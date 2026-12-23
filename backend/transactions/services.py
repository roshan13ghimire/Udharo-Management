
from decimal import Decimal

from django.db import models, transaction
from django.db.models import Sum
from django.core.exceptions import ValidationError

from customers.models import Customer
from .models import Transaction


def get_customer_balance(customer):
    totals = customer.transactions.aggregate(
        total_credit=Sum(
            "amount",
            filter=models.Q(
                transaction_type=Transaction.TransactionType.CREDIT
            )
        ),
        total_repayment=Sum(
            "amount",
            filter=models.Q(
                transaction_type=Transaction.TransactionType.REPAYMENT
            )
        ),
    )

    total_credit = totals["total_credit"] or Decimal("0.00")
    total_repayment = totals["total_repayment"] or Decimal("0.00")

    return total_credit - total_repayment


@transaction.atomic
def record_repayment(customer_id, amount, created_by, description=""):
    amount = Decimal(str(amount))

    if not amount.is_finite() or amount <= 0:
        raise ValidationError("Repayment amount must be greater than zero.")

    customer = Customer.objects.select_for_update().get(
        id=customer_id
    )

    if not customer.is_active:
        raise ValidationError("Cannot record repayment for an inactive customer.")

    current_balance = get_customer_balance(customer)

    if amount > current_balance:
        raise ValidationError(
            f"Repayment exceeds outstanding balance of {current_balance}."
        )

    return Transaction.objects.create(
        customer=customer,
        transaction_type=Transaction.TransactionType.REPAYMENT,
        amount=amount,
        created_by=created_by,
        description=description,
    )


@transaction.atomic
def record_credit(customer_id, amount, created_by, description=""):
    amount = Decimal(str(amount))

    if not amount.is_finite() or amount <= 0:
        raise ValidationError("Credit amount must be greater than zero.")

    customer = Customer.objects.select_for_update().get(
        id=customer_id
    )

    if not customer.is_active:
        raise ValidationError("Cannot record credit for an inactive customer.")

    return Transaction.objects.create(
        customer=customer,
        transaction_type=Transaction.TransactionType.CREDIT,
        amount=amount,
        created_by=created_by,
        description=description,
    )
