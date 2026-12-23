
from rest_framework import serializers

from .models import Supplier, SupplierTransaction
from .services import get_supplier_balance
from decimal import Decimal


class SupplierSerializer(serializers.ModelSerializer):

    outstanding_balance = serializers.SerializerMethodField()

    class Meta:
        model = Supplier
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

    def get_outstanding_balance(self, supplier):
        return str(get_supplier_balance(supplier))


class SupplierTransactionSerializer(serializers.ModelSerializer):

    supplier_name = serializers.CharField(
        source="supplier.name",
        read_only=True
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True
    )

    class Meta:
        model = SupplierTransaction

        fields = [
            "id",
            "supplier",
            "supplier_name",
            "transaction_type",
            "amount",
            "created_by",
            "created_by_username",
            "description",
            "transaction_date",
        ]

        read_only_fields = fields


class SupplierPurchaseSerializer(serializers.Serializer):

    supplier_id = serializers.IntegerField()

    purchase_amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01")
    )

    amount_paid = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.00")
    )

    description = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True
    )


class SupplierPaymentSerializer(serializers.Serializer):

    supplier_id = serializers.IntegerField()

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
