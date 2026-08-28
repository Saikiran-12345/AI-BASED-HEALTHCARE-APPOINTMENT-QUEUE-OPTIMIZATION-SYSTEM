import pytest
from django.urls import reverse
from rest_framework import status
from .models import Invoice, Payment
import datetime

@pytest.mark.django_db
class TestBillingAPI:
    def test_billing_invoice_creation_and_payment(self, patient_client, patient_user):
        patient = patient_user.patient_profile
        invoice = Invoice.objects.create(
            patient=patient,
            amount=100.00,
            tax=10.00,
            due_date=datetime.date.today() + datetime.timedelta(days=7)
        )
        assert invoice.total_amount == 110.00
        assert invoice.invoice_number.startswith('INV-')

        # Pay invoice
        url = reverse('billing-record-payment', args=[invoice.id])
        response = patient_client.post(url, {'amount': 110.00, 'method': 'CARD'})
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'PAID'
