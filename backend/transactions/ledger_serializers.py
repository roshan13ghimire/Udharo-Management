
from rest_framework import serializers


class LedgerTransactionSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    account_id = serializers.IntegerField()
    account_name = serializers.CharField()
    account_type = serializers.CharField()
    transaction_type = serializers.CharField()
    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    description = serializers.CharField(allow_blank=True)
    transaction_date = serializers.DateTimeField()
    created_by_username = serializers.CharField()
