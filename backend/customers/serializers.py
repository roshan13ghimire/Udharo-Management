from rest_framework import serializers

from .models import Customer
from transactions.services import get_customer_balance


class CustomerSerializer(serializers.ModelSerializer):
    outstanding_balance = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = [
            "id",
            "name",
            "phone",
            "address",
            "notes",
            "is_active",
            "outstanding_balance",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "outstanding_balance",
            "created_at",
            "updated_at",
        ]

    def get_outstanding_balance(self, customer):
        # Use annotated totals when available.
        if (
            hasattr(customer, "total_credit")
            and hasattr(customer, "total_repayment")
        ):
            balance = (
                customer.total_credit - customer.total_repayment
            )
        else:
            # Fallback for create/detail responses.
            balance = get_customer_balance(customer)

        return str(balance)