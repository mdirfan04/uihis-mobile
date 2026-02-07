// app/(tabs)/farmer/services/registration.service.ts
import { FarmerDTO } from "../context/FarmerContext";

export function buildRegistrationPayload(farmer: FarmerDTO) {
  if (!farmer) {
    console.warn("Farmer is empty, cannot build payload");
    return;
  }
  const clean = (val: any) => (val ? String(val).trim() : "");
  return {
    state_code: clean(farmer.state_code) || "08",
    district_code: clean(farmer.district_code),
    mandal_code: clean(farmer.mandal_code),
    panchayat_code: clean(farmer.panchayat_code),
    village_code: clean(farmer.village_code),
    habitation_code: clean(farmer.habitation_code),

    applicant_name: clean(farmer.applicant_name),
    swdh_name: clean(farmer.swdh_name),
    so_wo_do_ho: clean(farmer.so_wo_do_ho),

    category_code: clean(farmer.category_code),
    caste_code: clean(farmer.caste_code),
    gender: clean(farmer.gender),
    applicant_age: parseInt(String(farmer.applicant_age), 10) || 0, 

    year_code: "26", 
    year_main: "2025-26",
    dept_code: "01",

    survey_no: clean(farmer.survey_no),
    land_area_own: clean(farmer.land_area_own),
    appl_type: clean(farmer.appl_type),

    h_no: clean(farmer.h_no),
    street_location: clean(farmer.street_location),
    pin_code: clean(farmer.pin_code),
    email_id: clean(farmer.email_id),
    mobile_no: clean(farmer.mobile_no),

    aadhaar_no: clean(farmer.aadhaar_no),
    ellection_no: clean(farmer.ellection_no),
    pan_card_no: clean(farmer.pan_card_no),
    kissan_card_no: clean(farmer.kissan_card_no),
    ration_no: clean(farmer.ration_no),

    qualification_code: clean(farmer.qualification_code),
    income: clean(farmer.income),

    ll_state_code: clean(farmer.ll_state_code) || "08",
    ll_district_code: clean(farmer.ll_district_code),
    ll_mandal_code: clean(farmer.ll_mandal_code),
    ll_panchayat_code: clean(farmer.ll_panchayat_code),
    ll_village_code: clean(farmer.ll_village_code),
    ll_habitation_code: clean(farmer.ll_habitation_code),

    bank_code: clean(farmer.bank_code),
    branch_code: clean(farmer.branch_code),
    branch_ECS_code: clean(farmer.branch_ECS_code),
    account_no: clean(farmer.account_no),

    scheme_nonmfmb: "N",
    message: "Application Submitted",
    appl_reg_no: clean(farmer.appl_reg_no),
    uniqueid1: clean(farmer.uniqueid1),
    uniqueid2: clean(farmer.uniqueid2),
  };
}