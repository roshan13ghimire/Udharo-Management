
from decimal import Decimal

from django.db.models import Sum, Q
from django.db.models.functions import Coalesce

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from customers.models import Customer
from transactions.models import Transaction
from transactions.serializers import TransactionSerializer

from suppliers.models import Supplier, SupplierTransaction
from suppliers.serializers import SupplierTransactionSerializer


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Calculate customer receivables
        customer_totals = Transaction.objects.aggregate(
            total_credit=Coalesce(
                Sum(
                    "amount",
                    filter=Q(transaction_type="CREDIT")
                ),
                Decimal("0.00")
            ),
            total_repayment=Coalesce(
                Sum(
                    "amount",
                    filter=Q(transaction_type="REPAYMENT")
                ),
                Decimal("0.00")
            ),
        )

        total_receivable = (
            customer_totals["total_credit"]
            - customer_totals["total_repayment"]
        )

        # Calculate supplier payables
        supplier_totals = SupplierTransaction.objects.aggregate(
            total_purchases=Coalesce(
                Sum(
                    "amount",
                    filter=Q(transaction_type="PURCHASE")
                ),
                Decimal("0.00")
            ),
            total_payments=Coalesce(
                Sum(
                    "amount",
                    filter=Q(transaction_type="PAYMENT")
                ),
                Decimal("0.00")
            ),
        )

        total_payable = (
            supplier_totals["total_purchases"]
            - supplier_totals["total_payments"]
        )

        # Count active records
        active_customers = Customer.objects.filter(
            is_active=True
        ).count()

        active_suppliers = Supplier.objects.filter(
            is_active=True
        ).count()

        # Get recent transactions
        recent_customer_transactions = Transaction.objects.select_related(
            "customer", "created_by"
        ).order_by("-transaction_date", "-id")[:5]

        recent_supplier_transactions = SupplierTransaction.objects.select_related(
            "supplier", "created_by"
        ).order_by("-transaction_date", "-id")[:5]

        return Response({
            "financial_summary": {
                "total_receivable": str(total_receivable),
                "total_payable": str(total_payable),
            },
            "statistics": {
                "active_customers": active_customers,
                "active_suppliers": active_suppliers,
            },
            "recent_customer_transactions": TransactionSerializer(
                recent_customer_transactions,
                many=True
            ).data,
            "recent_supplier_transactions": SupplierTransactionSerializer(
                recent_supplier_transactions,
                many=True
            ).data,
        })
