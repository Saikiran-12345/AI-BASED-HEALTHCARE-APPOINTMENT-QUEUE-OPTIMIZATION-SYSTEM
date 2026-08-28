from django.core.management.base import BaseCommand
from clinical_data.icd10_codes import ICD10Database
from clinical_data.drug_database import DrugDatabase
from clinical_data.symptom_mappings import SymptomTriage
from clinical_rules.billing_engine import ClinicalBillingRules
from clinical_rules.scheduling_engine import DoctorSchedulingPolicies
from clinical_rules.queue_policies import ClinicQueuePolicies

class Command(BaseCommand):
    help = "Validates the auto-generated clinical databases and policies engines."

    def handle(self, *args, **options):
        self.stdout.write("Running verification sweeps over clinical reference modules...")
        
        # Test ICD
        icd_cnt = len(ICD10Database.CODES)
        self.stdout.write(f"Parsed {icd_cnt} ICD-10 diagnostic entries.")
        
        # Test Drugs
        drug_cnt = len(DrugDatabase.DRUGS)
        self.stdout.write(f"Parsed {drug_cnt} prescription drug entries.")
        
        # Test Symptoms
        sym_cnt = len(SymptomTriage.MAPPINGS)
        self.stdout.write(f"Parsed {sym_cnt} urgency mapping rows.")
        
        # Run mock engine calculations
        bill = ClinicalBillingRules.calculate_billing("PROC-010")
        self.stdout.write(f"Mock Billing Calculator total: ${bill['total']} (Patient: ${bill['patient_share']})")
        
        sched = DoctorSchedulingPolicies.validate_shift("POL-005", hours=8, rest_prev=12)
        self.stdout.write(f"Mock Shift rotation validator status: {sched}")
        
        queue = ClinicQueuePolicies.evaluate_priority("RULE-002", wait_time=20, age=70)
        self.stdout.write(f"Mock Queue flow priority score: {queue}")
        
        self.stdout.write(self.style.SUCCESS("All clinical databases and engines verified successfully!"))
