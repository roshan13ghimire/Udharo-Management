
from django.conf import settings
from django.db import models
from django.db.models import Q


class Transaction(models.Model):

    class TransactionType(models.TextChoices):
        CREDIT = "CREDIT", "Credit"
        REPAYMENT = "REPAYMENT", "Repayment"

    customer = models.ForeignKey(
        "customers.Customer",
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
        related_name="created_transactions"
    )

    description = models.CharField(
        max_length=255,
        blank=True
    )

    transaction_date = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-transaction_date"]

        constraints = [
            models.CheckConstraint(
                condition=Q(amount__gt=0),
                name="transaction_amount_must_be_positive",
            ),
        ]

    def __str__(self):
        return f"{self.transaction_type} - {self.amount}"
