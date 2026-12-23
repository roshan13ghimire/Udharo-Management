
from django.db.models import Q
from django.shortcuts import get_object_or_404

from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import ValidationError as DRFValidationError

from .models import Supplier, SupplierTransaction
from .serializers import (
    SupplierSerializer,
    SupplierTransactionSerializer,
    SupplierPurchaseSerializer,
    SupplierPaymentSerializer,
)
from .services import (
    get_supplier_balance,
    record_supplier_purchase,
    record_supplier_payment,
)


class AccountPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 100


class SupplierListCreateView(generics.ListCreateAPIView):
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = AccountPagination

    def get_queryset(self):
        queryset = Supplier.objects.all()

        search = self.request.query_params.get("search", "").strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(phone__icontains=search)
            )

        return queryset.order_by("name", "id")


class SupplierDetailView(generics.RetrieveUpdateAPIView):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated]


class SupplierBalanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        supplier = get_object_or_404(Supplier, pk=pk)

        balance = get_supplier_balance(supplier)

        return Response({
            "supplier_id": supplier.id,
            "supplier_name": supplier.name,
            "outstanding_balance": str(balance),
        })


class SupplierTransactionListView(generics.ListAPIView):
    queryset = SupplierTransaction.objects.select_related(
        "supplier", "created_by"
    ).all()

    serializer_class = SupplierTransactionSerializer
    permission_classes = [IsAuthenticated]


class SupplierPurchaseCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SupplierPurchaseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            purchase = record_supplier_purchase(
                supplier_id=serializer.validated_data["supplier_id"],
                purchase_amount=serializer.validated_data["purchase_amount"],
                amount_paid=serializer.validated_data["amount_paid"],
                created_by=request.user,
                description=serializer.validated_data.get("description", ""),
            )

        except Supplier.DoesNotExist:
            raise DRFValidationError({
                "supplier_id": "Supplier not found."
            })

        except DjangoValidationError as error:
            raise DRFValidationError({"detail": error.messages})

        return Response(
            SupplierTransactionSerializer(purchase).data,
            status=status.HTTP_201_CREATED
        )


class SupplierPaymentCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SupplierPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            payment = record_supplier_payment(
                supplier_id=serializer.validated_data["supplier_id"],
                amount=serializer.validated_data["amount"],
                created_by=request.user,
                description=serializer.validated_data.get("description", ""),
            )

        except Supplier.DoesNotExist:
            raise DRFValidationError({
                "supplier_id": "Supplier not found."
            })

        except DjangoValidationError as error:
            raise DRFValidationError({"detail": error.messages})

        return Response(
            SupplierTransactionSerializer(payment).data,
            status=status.HTTP_201_CREATED
        )
