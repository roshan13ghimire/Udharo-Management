
from decimal import Decimal

from django.db import models, transaction
from django.db.models import Sum
from django.core.exceptions import ValidationError

from .models import Supplier, SupplierTransaction


def get_supplier_balance(supplier):

    totals = supplier.transactions.aggregate(
        total_purchases=Sum(
            "amount",
            filter=models.Q(
                transaction_type=SupplierTransaction.TransactionType.PURCHASE
            )
        ),
        total_payments=Sum(
            "amount",
            filter=models.Q(
                transaction_type=SupplierTransaction.TransactionType.PAYMENT
            )
        ),
    )

    total_purchases = totals["total_purchases"] or Decimal("0.00")
    total_payments = totals["total_payments"] or Decimal("0.00")

    return total_purchases - total_payments


@transaction.atomic
def record_supplier_purchase(
    supplier_id,
    purchase_amount,
    amount_paid,
    created_by,
    description=""
):
    purchase_amount = Decimal(str(purchase_amount))
    amount_paid = Decimal(str(amount_paid))

    if not purchase_amount.is_finite() or purchase_amount <= 0:
        raise ValidationError("Purchase amount must be greater than zero.")

    if not amount_paid.is_finite() or amount_paid < 0:
        raise ValidationError("Amount paid cannot be negative.")

    if amount_paid > purchase_amount:
        raise ValidationError(
            "Amount paid cannot exceed the purchase amount."
        )

    supplier = Supplier.objects.select_for_update().get(
        id=supplier_id
    )

    if not supplier.is_active:
        raise ValidationError(
            "Cannot record a purchase for an inactive supplier."
        )

    purchase = SupplierTransaction.objects.create(
        supplier=supplier,
        transaction_type=SupplierTransaction.TransactionType.PURCHASE,
        amount=purchase_amount,
        created_by=created_by,
        description=description,
    )

    if amount_paid > 0:
        SupplierTransaction.objects.create(
            supplier=supplier,
            transaction_type=SupplierTransaction.TransactionType.PAYMENT,
            amount=amount_paid,
            created_by=created_by,
            description=f"Immediate payment for purchase #{purchase.id}",
        )

    return purchase


@transaction.atomic
def record_supplier_payment(
    supplier_id,
    amount,
    created_by,
    description=""
):
    amount = Decimal(str(amount))

    if not amount.is_finite() or amount <= 0:
        raise ValidationError("Payment amount must be greater than zero.")

    supplier = Supplier.objects.select_for_update().get(
        id=supplier_id
    )

    if not supplier.is_active:
        raise ValidationError(
            "Cannot record payment for an inactive supplier."
        )

    current_balance = get_supplier_balance(supplier)

    if amount > current_balance:
        raise ValidationError(
            f"Payment exceeds outstanding balance of {current_balance}."
        )

    return SupplierTransaction.objects.create(
        supplier=supplier,
        transaction_type=SupplierTransaction.TransactionType.PAYMENT,
        amount=amount,
        created_by=created_by,
        description=description,
    )
