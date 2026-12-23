
from decimal import Decimal

from django.db import models
from django.db.models import F, Sum, Value, CharField
from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from django.utils.dateparse import parse_date

from customers.models import Customer
from suppliers.models import SupplierTransaction

from rest_framework import generics, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError as DRFValidationError

from .models import Transaction
from .serializers import (
    TransactionSerializer,
    CreditSerializer,
    RepaymentSerializer,
)
from .services import record_credit, record_repayment
from .ledger_serializers import LedgerTransactionSerializer


class TransactionListView(generics.ListAPIView):
    queryset = Transaction.objects.select_related(
        "customer", "created_by"
    ).all()

    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]


class CreditCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CreditSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            transaction = record_credit(
                customer_id=serializer.validated_data["customer_id"],
                amount=serializer.validated_data["amount"],
                created_by=request.user,
                description=serializer.validated_data.get("description", ""),
            )
        except Customer.DoesNotExist:
            raise Http404("Customer not found.")
        except DjangoValidationError as error:
            raise DRFValidationError({"detail": error.messages})

        response_serializer = TransactionSerializer(transaction)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )


class RepaymentCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = RepaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            transaction = record_repayment(
                customer_id=serializer.validated_data["customer_id"],
                amount=serializer.validated_data["amount"],
                created_by=request.user,
                description=serializer.validated_data.get("description", ""),
            )
        except Customer.DoesNotExist:
            raise Http404("Customer not found.")
        except DjangoValidationError as error:
            raise DRFValidationError({"detail": error.messages})

        response_serializer = TransactionSerializer(transaction)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )


class LedgerPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 100


class LedgerListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        search = request.query_params.get("search", "").strip()
        transaction_type = request.query_params.get("type", "ALL")
        account_type = request.query_params.get("account", "ALL")
        account_id = request.query_params.get("account_id")

        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        valid_types = {
            "ALL",
            "CREDIT",
            "REPAYMENT",
            "PURCHASE",
            "PAYMENT",
        }

        if transaction_type not in valid_types:
            raise DRFValidationError({
                "type": "Invalid transaction type."
            })

        if account_type not in {"ALL", "Customer", "Supplier"}:
            raise DRFValidationError({
                "account": "Invalid account type."
            })

        # Account ID must be used with a specific account type.
        if account_id is not None:
            if account_type == "ALL":
                raise DRFValidationError({
                    "account": "Select Customer or Supplier when filtering by account_id."
                })

            try:
                account_id = int(account_id)
                if account_id <= 0:
                    raise ValueError
            except (TypeError, ValueError):
                raise DRFValidationError({
                    "account_id": "Enter a valid positive account ID."
                })

        parsed_start = parse_date(start_date) if start_date else None
        parsed_end = parse_date(end_date) if end_date else None

        if start_date and not parsed_start:
            raise DRFValidationError({
                "start_date": "Use YYYY-MM-DD format."
            })

        if end_date and not parsed_end:
            raise DRFValidationError({
                "end_date": "Use YYYY-MM-DD format."
            })

        if parsed_start and parsed_end and parsed_start > parsed_end:
            raise DRFValidationError({
                "end_date": "End date cannot be earlier than start date."
            })

        customer_queryset = Transaction.objects.all()
        supplier_queryset = SupplierTransaction.objects.all()

        # Filter by transaction type.
        if transaction_type != "ALL":
            customer_queryset = customer_queryset.filter(
                transaction_type=transaction_type
            )
            supplier_queryset = supplier_queryset.filter(
                transaction_type=transaction_type
            )

        # Filter by account type.
        if account_type == "Customer":
            supplier_queryset = supplier_queryset.none()
        elif account_type == "Supplier":
            customer_queryset = customer_queryset.none()

        # Filter by specific account ID BEFORE pagination.
        if account_id is not None:
            if account_type == "Customer":
                customer_queryset = customer_queryset.filter(
                    customer_id=account_id
                )
            elif account_type == "Supplier":
                supplier_queryset = supplier_queryset.filter(
                    supplier_id=account_id
                )

        # Filter by date.
        if parsed_start:
            customer_queryset = customer_queryset.filter(
                transaction_date__date__gte=parsed_start
            )
            supplier_queryset = supplier_queryset.filter(
                transaction_date__date__gte=parsed_start
            )

        if parsed_end:
            customer_queryset = customer_queryset.filter(
                transaction_date__date__lte=parsed_end
            )
            supplier_queryset = supplier_queryset.filter(
                transaction_date__date__lte=parsed_end
            )

        # Filter by account name or description.
        if search:
            customer_queryset = customer_queryset.filter(
                models.Q(customer__name__icontains=search)
                | models.Q(description__icontains=search)
            )
            supplier_queryset = supplier_queryset.filter(
                models.Q(supplier__name__icontains=search)
                | models.Q(description__icontains=search)
            )

        # Calculate totals across all matching records.
        customer_added = customer_queryset.filter(
            transaction_type="CREDIT"
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        supplier_added = supplier_queryset.filter(
            transaction_type="PURCHASE"
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        customer_reduced = customer_queryset.filter(
            transaction_type="REPAYMENT"
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        supplier_reduced = supplier_queryset.filter(
            transaction_type="PAYMENT"
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        added_total = customer_added + supplier_added
        reduced_total = customer_reduced + supplier_reduced

        # Customer transactions.
        customer_rows = (
            customer_queryset
            .order_by()
            .values("id")
            .annotate(
                account_id=F("customer_id"),
                account_name=F("customer__name"),
                account_type=Value(
                    "Customer",
                    output_field=CharField(max_length=20)
                ),
                transaction_type=F("transaction_type"),
                amount=F("amount"),
                description=F("description"),
                transaction_date=F("transaction_date"),
                created_by_username=F("created_by__username"),
            )
            .values(
                "id",
                "account_id",
                "account_name",
                "account_type",
                "transaction_type",
                "amount",
                "description",
                "transaction_date",
                "created_by_username",
            )
        )

        # Supplier transactions.
        supplier_rows = (
            supplier_queryset
            .order_by()
            .values("id")
            .annotate(
                account_id=F("supplier_id"),
                account_name=F("supplier__name"),
                account_type=Value(
                    "Supplier",
                    output_field=CharField(max_length=20)
                ),
                transaction_type=F("transaction_type"),
                amount=F("amount"),
                description=F("description"),
                transaction_date=F("transaction_date"),
                created_by_username=F("created_by__username"),
            )
            .values(
                "id",
                "account_id",
                "account_name",
                "account_type",
                "transaction_type",
                "amount",
                "description",
                "transaction_date",
                "created_by_username",
            )
        )

        # Combine customer and supplier transactions.
        combined_rows = customer_rows.union(
            supplier_rows,
            all=True
        ).order_by(
            "-transaction_date",
            "-id",
            "account_type",
        )

        # Paginate the filtered results.
        paginator = LedgerPagination()

        page = paginator.paginate_queryset(
            combined_rows,
            request,
            view=self
        )

        serializer = LedgerTransactionSerializer(page, many=True)

        response = paginator.get_paginated_response(serializer.data)

        response.data["totals"] = {
            "balance_added": str(added_total),
            "balance_reduced": str(reduced_total),
        }

        return response
