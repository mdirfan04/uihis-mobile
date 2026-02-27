import axios from 'axios';
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../serviceFolder/api';

const SchemeFormContext = createContext<any>(null);

export const SchemeFormProvider = ({ children }: any) => {
  // const [form, setForm] = useState({

  //   registrationId: "",
  //   /* Step 1 */
  //   department: '',
  //   year: '25',
  //   scheme: '',
  //   componentType: '',
  //   component: '',
  //   subComponent: '',
  //   cropItem: '',

  //   /* Step 2 */
  //   unit: '',
  //   totalArea: '',
  //   appliedArea: '',
  //   surveyNo: '',
  //   soilType: '',
  //   irrigationSource: '',
  //   landType: '',
  //   waterPump: '',
  //   vermiCompost: '',
  //   dripIrrigation: '',
  //   mipApplied: '',
  //   agency_ppo: 'test',

  //   /* Step 3 */
  //   address: {
  //     state: '08',
  //     district: '',
  //     mandal: '',
  //     panchayat: '',
  //     village: '',
  //     habitation: '',
  //   }
  // });

  const initialState = {
    registrationId: "",
    department: '',
    year: '25',
    scheme: '',
    componentType: '',
    component: '',
    subComponent: '',
    cropItem: '',
    unit: '',
    totalArea: '',
    appliedArea: '',
    surveyNo: '',
    soilType: '',
    irrigationSource: '',
    landType: '',
    waterPump: '',
    vermiCompost: '',
    dripIrrigation: '',
    mipApplied: '',
    agency_ppo: 'test',
    address: {
      state: '08',
      district: '',
      mandal: '',
      panchayat: '',
      village: '',
      habitation: '',
    }
  };
  const [form, setForm] = useState(initialState);
  const updateForm = useCallback((data: any) => {
    setForm(prev => {
      const next = typeof data === "function" ? data(prev) : { ...prev, ...data };
      return next;
    });
  }, []);

  useEffect(() => {
  console.log("🔥 SchemeFormProvider mounted");
  return () => console.log("❌ SchemeFormProvider unmounted");
}, []);

  const mapFormToBackendPayload = (form: any) => {
    return {
      appl_reg_no: form.registrationId,
      dept_code: form.department,
      year_code: form.year,
      scheme_code: form.scheme,
      component_type_code: form.componentType,
      component_code: form.component,
      sub_component_code: form.subComponent,
      crop_item_code: form.cropItem,

      unit_code: form.unit,
      land_area_own: form.totalArea,
      land_area: form.appliedArea,
      survey_no: form.surveyNo,
      soiltype_code: form.soilType,
      irrigation_source_code: form.irrigationSource,
      landtype_code: form.landType,
      pumps: form.waterPump,
      vermi_compost: form.vermiCompost,
      drip_irrigation: form.dripIrrigation,
      applied_apmip: form.mipApplied,

      ll_state_code: form.address.state,
      ll_district_code: form.address.district,
      ll_mandal_code: form.address.mandal,
      ll_panchayat_code: form.address.panchayat,
      ll_village_code: form.address.village,
      ll_habitation_code: form.address.habitation,
      agency_ppo: form.agency_ppo,
    };
  };

  const resetForm = () => setForm(initialState);

  const submitSchemeFiling = async () => {
    try {
      const payload = mapFormToBackendPayload(form);
      const response = await api.post(`/AddScheme?kon=08`, payload, {
        headers: { "Content-Type": "application/json" },
        responseType: "text",
      });
      return response.data;
    } catch (err: any) {
      throw new Error(err.response?.data || err.message);
    }
  };

  const value = React.useMemo(() => ({
    form,
    updateForm,
    submitSchemeFiling,
    resetForm
  }), [form, updateForm]);


  return (
    <SchemeFormContext.Provider value={value}>
      {children}
    </SchemeFormContext.Provider>
  );
};
export const useSchemeForm = () => {
  const context = useContext(SchemeFormContext);
  if (!context) {
    console.warn("SchemeFormProvider missing! Using fallback.");
    return { form: {}, updateForm: () => { }, submitSchemeFiling: async () => { } };
  }
  return context;
};

export default useSchemeForm