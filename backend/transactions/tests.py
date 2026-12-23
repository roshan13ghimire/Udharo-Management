
from decimal import Decimal

from django.test import TestCase
from django.core.exceptions import ValidationError

from accounts.models import User
from customers.models import Customer
from transactions.models import Transaction
from transactions.services import (
    get_customer_balance,
    record_repayment,
)
from transactions.services import (
    get_customer_balance,
    record_repayment,
    record_credit,
)

from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse



class TransactionServiceTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="family_user",
            password="testpassword123"
        )

        self.customer = Customer.objects.create(
            name="Test Customer"
        )

        Transaction.objects.create(
            customer=self.customer,
            transaction_type=Transaction.TransactionType.CREDIT,
            amount=Decimal("500.00"),
            created_by=self.user,
        )

    def test_customer_balance(self):
        balance = get_customer_balance(self.customer)

        self.assertEqual(balance, Decimal("500.00"))

    def test_successful_repayment(self):
        record_repayment(
            customer_id=self.customer.id,
            amount="200.00",
            created_by=self.user,
        )

        balance = get_customer_balance(self.customer)

        self.assertEqual(balance, Decimal("300.00"))

    def test_repayment_exceeding_balance_is_rejected(self):
        with self.assertRaises(ValidationError):
            record_repayment(
                customer_id=self.customer.id,
                amount="600.00",
                created_by=self.user,
            )

    def test_zero_repayment_is_rejected(self):
        with self.assertRaises(ValidationError):
            record_repayment(
                customer_id=self.customer.id,
                amount="0.00",
                created_by=self.user,
            )

    def test_negative_repayment_is_rejected(self):
        with self.assertRaises(ValidationError):
            record_repayment(
                customer_id=self.customer.id,
                amount="-50.00",
                created_by=self.user,
            )

    def test_inactive_customer_repayment_is_rejected(self):
        self.customer.is_active = False
        self.customer.save()

        with self.assertRaises(ValidationError):
            record_repayment(
                customer_id=self.customer.id,
                amount="100.00",
                created_by=self.user,
            )
    
    def test_successful_credit(self):
        record_credit(
            customer_id=self.customer.id,
            amount="300.00",
            created_by=self.user,
        )

        balance = get_customer_balance(self.customer)

        self.assertEqual(balance, Decimal("800.00"))

    def test_zero_credit_is_rejected(self):
        with self.assertRaises(ValidationError):
            record_credit(
                customer_id=self.customer.id,
                amount="0.00",
                created_by=self.user,
            )

    def test_negative_credit_is_rejected(self):
        with self.assertRaises(ValidationError):
            record_credit(
                customer_id=self.customer.id,
                amount="-100.00",
                created_by=self.user,
            )


class TransactionAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="api_test_user",
            password="test-password-123"
        )

        self.customer = Customer.objects.create(
            name="API Test Customer"
        )

        self.client.force_authenticate(user=self.user)

    def test_create_credit(self):
        response = self.client.post(
            "/api/transactions/credit/",
            {
                "customer_id": self.customer.id,
                "amount": "500.00",
                "description": "API credit test",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_repayment(self):
        record_credit(
            customer_id=self.customer.id,
            amount="500.00",
            created_by=self.user,
        )

        response = self.client.post(
            "/api/transactions/repayment/",
            {
                "customer_id": self.customer.id,
                "amount": "200.00",
                "description": "API repayment test",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_reject_overpayment(self):
        record_credit(
            customer_id=self.customer.id,
            amount="300.00",
            created_by=self.user,
        )

        response = self.client.post(
            "/api/transactions/repayment/",
            {
                "customer_id": self.customer.id,
                "amount": "400.00",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
