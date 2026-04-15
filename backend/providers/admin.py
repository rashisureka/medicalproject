from django.contrib import admin
from .models import Hospital, Doctor


@admin.register(Hospital)
class HospitalAdmin(admin.ModelAdmin):
    list_display = ("hospital_name", "city", "area", "rating", "bed_count", "nabh_accredited")
    list_filter = ("city", "nabh_accredited", "has_cashless")
    search_fields = ("hospital_name", "city", "area")


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ("name", "specialization", "hospital", "rating", "consultation_fee", "teleconsult_available")
    list_filter = ("specialization", "teleconsult_available", "gender")
    search_fields = ("name", "specialization")
