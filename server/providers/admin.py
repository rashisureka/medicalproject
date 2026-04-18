from django.contrib import admin
from .models import Hospital, Doctor, Condition, Procedure, ImplantOption, ProcedureCost


@admin.register(Hospital)
class HospitalAdmin(admin.ModelAdmin):
    list_display = ("hospital_name", "hospital_id", "city", "tier", "rating", "has_cashless", "loan_available")
    list_filter = ("city", "tier", "nabh_accredited", "has_cashless", "loan_available")
    search_fields = ("hospital_name", "hospital_id", "city")


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ("name", "specialization", "hospital", "rating", "consultation_fee", "teleconsult_available")
    list_filter = ("specialization", "teleconsult_available", "gender")
    search_fields = ("name", "specialization")


@admin.register(Condition)
class ConditionAdmin(admin.ModelAdmin):
    list_display = ("name", "icd_10")
    search_fields = ("name", "icd_10")


@admin.register(Procedure)
class ProcedureAdmin(admin.ModelAdmin):
    list_display = ("name", "condition", "snomed_code", "typical_stay_default", "per_day_excess")
    list_filter = ("condition",)
    search_fields = ("name",)


@admin.register(ImplantOption)
class ImplantOptionAdmin(admin.ModelAdmin):
    list_display = ("name", "procedure", "price_range_min", "price_range_max", "extra_cost")
    list_filter = ("procedure",)


@admin.register(ProcedureCost)
class ProcedureCostAdmin(admin.ModelAdmin):
    list_display = ("procedure", "hospital", "total_price", "base_price", "confidence_score", "room_type", "implant_type")
    list_filter = ("procedure", "hospital__city", "room_type", "comorbidity")
    search_fields = ("hospital__hospital_name", "procedure__name")
