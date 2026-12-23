
from django.conf import settings
from django.db import models
from django.db.models import Q


class Supplier(models.Model):

    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class SupplierTransaction(models.Model):

    class TransactionType(models.TextChoices):
        PURCHASE = "PURCHASE", "Purchase"
        PAYMENT = "PAYMENT", "Payment"

    supplier = models.ForeignKey(
        Supplier,
        on_delete=models.PROTECT,
        related_name="transactions"
    )

    transaction_type = models.CharField(
        max_length=10,
        choices=TransactionType.choices
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_supplier_transactions"
    )

    description = models.CharField(
        max_length=255,
        blank=True
    )

    transaction_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-transaction_date"]

        constraints = [
            models.CheckConstraint(
                condition=Q(amount__gt=0),
                name="supplier_transaction_amount_positive",
            ),
        ]

    def __str__(self):
        return f"{self.transaction_type} - {self.amount}"
