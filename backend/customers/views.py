
from django.db.models import Sum, Q, Value, DecimalField
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from .models import Customer
from .serializers import CustomerSerializer
from transactions.services import get_customer_balance


class AccountPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 100


def customers_with_balances():
    money_field = DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    return Customer.objects.annotate(
        total_credit=Coalesce(
            Sum(
                "transactions__amount",
                filter=Q(
                    transactions__transaction_type="CREDIT"
                ),
            ),
            Value(0),
            output_field=money_field,
        ),
        total_repayment=Coalesce(
            Sum(
                "transactions__amount",
                filter=Q(
                    transactions__transaction_type="REPAYMENT"
                ),
            ),
            Value(0),
            output_field=money_field,
        ),
    )


class CustomerListCreateView(generics.ListCreateAPIView):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = AccountPagination

    def get_queryset(self):
        queryset = customers_with_balances()

        search = self.request.query_params.get("search", "").strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(phone__icontains=search)
            )

        return queryset.order_by("name", "id")


class CustomerDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return customers_with_balances()


class CustomerBalanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        customer = get_object_or_404(Customer, pk=pk)

        balance = get_customer_balance(customer)

        return Response({
            "customer_id": customer.id,
            "customer_name": customer.name,
            "outstanding_balance": str(balance),
        })
