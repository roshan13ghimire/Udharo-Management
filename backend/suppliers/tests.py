
from decimal import Decimal

from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

from .models import Supplier, SupplierTransaction
from .services import (
    get_supplier_balance,
    record_supplier_purchase,
    record_supplier_payment,
)

User = get_user_model()


class SupplierServiceTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="supplier_test_user",
            password="test-password-123"
        )

        self.supplier = Supplier.objects.create(
            name="ABC Wholesale"
        )

    def test_record_purchase_with_immediate_payment(self):
        record_supplier_purchase(
            supplier_id=self.supplier.id,
            purchase_amount="2000.00",
            amount_paid="800.00",
            created_by=self.user,
        )

        self.assertEqual(
            self.supplier.transactions.count(), 2
        )

        self.assertEqual(
            get_supplier_balance(self.supplier),
            Decimal("1200.00")
        )

    def test_record_credit_purchase_without_payment(self):
        record_supplier_purchase(
            supplier_id=self.supplier.id,
            purchase_amount="1000.00",
            amount_paid="0.00",
            created_by=self.user,
        )

        self.assertEqual(
            self.supplier.transactions.count(), 1
        )

        self.assertEqual(
            get_supplier_balance(self.supplier),
            Decimal("1000.00")
        )

    def test_record_later_supplier_payment(self):
        record_supplier_purchase(
            supplier_id=self.supplier.id,
            purchase_amount="1000.00",
            amount_paid="0.00",
            created_by=self.user,
        )

        record_supplier_payment(
            supplier_id=self.supplier.id,
            amount="400.00",
            created_by=self.user,
        )

        self.assertEqual(
            get_supplier_balance(self.supplier),
            Decimal("600.00")
        )

    def test_reject_payment_exceeding_balance(self):
        record_supplier_purchase(
            supplier_id=self.supplier.id,
            purchase_amount="300.00",
            amount_paid="0.00",
            created_by=self.user,
        )

        with self.assertRaises(ValidationError):
            record_supplier_payment(
                supplier_id=self.supplier.id,
                amount="400.00",
                created_by=self.user,
            )

        self.assertEqual(
            get_supplier_balance(self.supplier),
            Decimal("300.00")
        )

    def test_reject_zero_purchase(self):
        with self.assertRaises(ValidationError):
            record_supplier_purchase(
                supplier_id=self.supplier.id,
                purchase_amount="0.00",
                amount_paid="0.00",
                created_by=self.user,
            )

    def test_reject_payment_greater_than_purchase(self):
        with self.assertRaises(ValidationError):
            record_supplier_purchase(
                supplier_id=self.supplier.id,
                purchase_amount="500.00",
                amount_paid="600.00",
                created_by=self.user,
            )

        self.assertEqual(
            self.supplier.transactions.count(), 0
        )
