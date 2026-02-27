import React, { createContext, useCallback, useContext } from "react";

/* =========================
   TYPES (MATCH SWAGGER)
========================= */

export type ApplicationForm = {
  // Address
  state_code: string;
  district_code: string;
  mandal_code: string;
  panchayat_code: string;
  village_code: string;
  habitation_code: string;

  // Personal
  applicant_name: string;
  name_in_local_language: string;
  swdh_name: string;
  category_code: string;
  category_name: string;
  caste_code: string;
  caste_name: string;
  year_code: string;
  survey_no: string;
  appl_type: string;
  gender: string;
  so_wo_do_ho: string;
  h_no: string;
  street_location: string;
  email_id: string;
  pin_code: string;
  mobile_no: string;
  applicant_age: number;
  qualification_code: string;
  income: string;

  // Land
  land_area_own: string;
  ll_state_code: string;
  ll_district_code: string;
  ll_mandal_code: string;
  ll_panchayat_code: string;
  ll_village_code: string;
  ll_habitation_code: string;

  // Bank
  bank_code: string;
  branch_code: string;
  branch_ECS_code: string;
  account_no: string;

  // IDs
  pan_card_no: string;
  kissan_card_no: string;
  ration_no: string;
  ellection_no: string;
  aadhaar_no: string;
  uniqueid1: string; // PPP
  uniqueid2: string; // MFMB

  // Meta
  scheme_nonmfmb: string;
  appl_reg_no: string;
  std_code: string | "";
  phone_resi: string | "";
  dept_code: string | "01";
  year_main: string | "2025-26";
  message: string | "";

  // Photo (not sent in JSON)
  photo_uri: string;
  photo_file: {
    uri: string;
    name: string;
    type: string;
  };
};

export type ApplicationFormDraft = {
  // Address
  state_code?: string;
  district_code?: string;
  mandal_code?: string;
  panchayat_code?: string;
  village_code?: string;
  habitation_code?: string;

  state_name?: string;
  district_name?: string;
  mandal_name?: string;
  panchayat_name?: string;
  village_name?: string;
  habitation_name?: string;

  // Personal
  applicant_name?: string;
  name_in_local_language?: string;
  swdh_name?: string;
  category_code?: string;
  caste_code?: string;
  caste_name?: string;
  category_name?: string;
  year_code?: string;
  survey_no?: string;
  appl_type?: string;
  appl_type_name?: string;
  gender?: string;
  so_wo_do_ho?: string;
  h_no?: string;
  street_location?: string;
  address_in_local_language?: string;
  email_id?: string;
  pin_code?: string;
  mobile_no?: string;
  applicant_age?: number;
  qualification_code?: string;
  income?: string;

  // Land
  spillOverTransactions?: boolean;
  specialApplicationType?: boolean;
  financial_year?: string;
  department_code?: string;
  special_application_type?: string;
  sameAsAboveAddress?: boolean;
  land_area_own?: string;
  ll_state_code?: string;
  ll_district_code?: string;
  ll_mandal_code?: string;
  ll_panchayat_code?: string;
  ll_village_code?: string;
  ll_habitation_code?: string;

  // Bank
  bank_code?: string;
  branch_code?: string;
  branch_ECS_code?: string;
  account_no?: string;
  bank_name?: string;
  branch_name?: string;

  // IDs
  pan_card_no?: string;
  kissan_card_no?: string;
  ration_no?: string;
  ellection_no?: string;
  aadhaar_no?: string; // PPP
  uniqueid1?: string; // PPP
  uniqueid2?: string; // MFMB

  // Meta
  scheme_nonmfmb?: string;
  appl_reg_no?: string;
  std_code?: string;
  phone_resi?: string;
  dept_code?: string;
  dept_name?: string;
  year_main?: string;
  message?: string;

  // Photo (not sent in JSON)
  photo_uri?: string;
  photo_file?: {
    uri: string;
    name: string;
    type: string;
  };
}

/* =========================
   CONTEXT SHAPE
========================= */

type ContextType = {
  form: ApplicationFormDraft;
  updateFields: (data: Partial<ApplicationFormDraft>) => void;
  resetForm: () => void;

  validateForm: () => {
    isValid: boolean;
    errors: string[];
  };

  submitForm: () => Promise<string>;
};

/* =========================
   CONTEXT
========================= */

const FormStateContext = createContext<ApplicationFormDraft | null>(null);
const FormActionsContext = createContext<Omit<ContextType, "form"> | null>(null);

export const useApplicationForm = () => {
  const form = useContext(FormStateContext);
  const actions = useContext(FormActionsContext);

  if (!form || !actions) {
    throw new Error("useApplicationForm must be used inside provider");
  }

  return { form, ...actions };
};

/* =========================
   PROVIDER
========================= */

const API_BASE = "https://YOUR_API_BASE_URL/";

type Action =
  | { type: "UPDATE_FIELDS"; payload: Partial<ApplicationFormDraft> }
  | { type: "RESET" };

function formReducer(
  state: ApplicationFormDraft,
  action: Action
): ApplicationFormDraft {
  switch (action.type) {
    case "UPDATE_FIELDS":
      // shallow merge ONLY changed fields
      return Object.assign({}, state, action.payload);

    case "RESET":
      return {};

    default:
      return state;
  }
}

export const ApplicationFormProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [form, dispatch] = React.useReducer(formReducer, {});
  const formRef = React.useRef(form);
  React.useEffect(() => {
    formRef.current = form;
  }, [form]);
  /* ---------- UPDATE ---------- */
  const updateFields = useCallback((data: Partial<ApplicationFormDraft>) => {
    dispatch({ type: "UPDATE_FIELDS", payload: data });
  }, []);

  const resetForm = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);
  /* ---------- VALIDATION ---------- */
  const validateForm = useCallback(() => {
    const f = formRef.current;
    const errors: string[] = [];

    if (!f.applicant_name) errors.push("Applicant Name");
    if (!f.swdh_name) errors.push("Guardian Name");
    if (!f.gender) errors.push("Gender");
    if (!f.applicant_age) errors.push("Age");
    if (!f.aadhaar_no) errors.push("Aadhaar No");

    if (!f.state_code) errors.push("State");
    if (!f.district_code) errors.push("District");
    if (!f.village_code) errors.push("Village");
    if (!f.mobile_no) errors.push("Mobile No");

    if (!f.bank_code) errors.push("Bank");
    if (!f.branch_code) errors.push("Branch");
    if (!f.account_no) errors.push("Account Number");

    if (!f.land_area_own) errors.push("Land Area");
    if (!f.survey_no) errors.push("Survey No");

    return { isValid: errors.length === 0, errors };
  }, []);

  /* ---------- SUBMIT ---------- */
  const submittingRef = React.useRef(false);
  const submitForm = useCallback(async (): Promise<string> => {
    // Always read latest form snapshot
    if (submittingRef.current) return "";
    submittingRef.current = true;
    const f = formRef.current;

    // Build payload WITHOUT copying unnecessary fields
    const { photo_uri, photo_file, ...payload } = f;

    const res = await fetch(API_BASE + "UIHis/SubmitApplication", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Form submission failed");
    }

    const appl_reg_no = await res.text();

    /* ---------- Upload photo separately ---------- */
    if (photo_file) {
      const fd = new FormData();
      fd.append("appl_reg_no", appl_reg_no);
      fd.append("photo", photo_file as any);

      await fetch(API_BASE + "UIHis/UploadPhoto", {
        method: "POST",
        body: fd,
      });
    }

    // update context AFTER submit
    dispatch({
      type: "UPDATE_FIELDS",
      payload: { appl_reg_no },
    });
    submittingRef.current = false;

    return appl_reg_no;
  }, []);

  const actions = React.useMemo(() => ({
    updateFields,
    resetForm,
    validateForm,
    submitForm,
  }), []);

  return (
    <FormActionsContext.Provider value={actions}>
      <FormStateContext.Provider value={form}>
        {children}
      </FormStateContext.Provider>
    </FormActionsContext.Provider>
  );
};
