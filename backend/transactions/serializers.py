
from rest_framework import serializers

from .models import Transaction
from decimal import Decimal


class TransactionSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.name",
        read_only=True
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True
    )

    class Meta:
        model = Transaction

        fields = [
            "id",
            "customer",
            "customer_name",
            "transaction_type",
            "amount",
            "created_by",
            "created_by_username",
            "description",
            "transaction_date",
        ]

        read_only_fields = fields


class CreditSerializer(serializers.Serializer):
    customer_id = serializers.IntegerField()
    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01")
    )
    description = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True
    )


class RepaymentSerializer(serializers.Serializer):
    customer_id = serializers.IntegerField()
    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01")
    )
    description = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True
    )
