const API_PATHS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    REFRESH: "/auth/refresh",
  },
  followUps: {
    upcoming: "/follow-ups/upcoming",
    overdue: "/follow-ups/overdue",
    pendingAssessment: "/follow-ups/pending-assessment",
    scheduleFollowUp: (followUpId: string) =>
      `/follow-ups/${followUpId}/schedule`,
    submitAssessment: (followUpId: string) =>
      `/follow-ups/${followUpId}/assessment`,
    rescheduleFollowUp: (followUpId: string) =>
      `/follow-ups/${followUpId}/reschedule`,
  },
  appointments: {
    list: "/appointments",
    create: "/appointments",
    update: (id: string) => `/appointments/${id}`,
    checkIn: (id: string) => `/appointments/${id}/check-in`,
    stage: (id: string) => `/appointments/${id}/stage`,
  },
  serviceCatalog: {
    groups: {
      list: "/service-groups",
      create: "/service-groups",
      update: (id: string) => `/service-groups/${id}`,
    },
    services: {
      list: "/catalog-services",
      create: "/catalog-services",
      update: (id: string) => `/catalog-services/${id}`,
    },
  },
  medicines: {
    list: "/medicines",
    create: "/medicines",
    import: "/medicines/import",
    detail: (id: string) => `/medicines/${id}`,
    update: (id: string) => `/medicines/${id}`,
    delete: (id: string) => `/medicines/${id}`,
  },
  patients: {
    list: "/patients",
    create: "/patients",
    detail: (id: string) => `/patients/${id}`,
    update: (id: string) => `/patients/${id}`,
    import: "/patients/import",
  },

  patientServices: {
    list: (patientId: string) => `/patients/${patientId}/services`,
    create: (patientId: string) => `/patients/${patientId}/services`,
    createMany: (patientId: string) => `/patients/${patientId}/services/bulk`,
    applyCombo: (patientId: string) => `/patients/${patientId}/services/combo`,
    update: (patientId: string, serviceId: string) =>
      `/patients/${patientId}/services/${serviceId}`,
    cancel: (patientId: string, serviceId: string) =>
      `/patients/${patientId}/services/${serviceId}/cancel`,
    delete: (patientId: string, serviceId: string) =>
      `/patients/${patientId}/services/${serviceId}`,
  },
  patientPayments: {
    list: (patientId: string) => `/patients/${patientId}/payments`,
    create: (patientId: string) => `/patients/${patientId}/payments`,
    createRefund: (patientId: string) =>
      `/patients/${patientId}/payments/refunds`,
    createDeposit: (patientId: string) =>
      `/patients/${patientId}/payments/deposits`,
    createDepositRefund: (patientId: string) =>
      `/patients/${patientId}/payments/deposits/refunds`,
  },
  patientTreatment: {
    listByPatient: (patientId: string) =>
      `/patients/${patientId}/treatment-sessions`,
    listByService: (patientId: string, serviceId: string) =>
      `/patients/${patientId}/services/${serviceId}/treatment-sessions`,
    upsert: (patientId: string, serviceId: string) =>
      `/patients/${patientId}/services/${serviceId}/treatment-sessions`,
    uploadImage: (
      patientId: string,
      serviceId: string,
      sessionNumber: number
    ) =>
      `/patients/${patientId}/services/${serviceId}/treatment-sessions/${sessionNumber}/images`,
    deleteImage: (
      patientId: string,
      serviceId: string,
      sessionNumber: number,
      imageId: string
    ) =>
      `/patients/${patientId}/services/${serviceId}/treatment-sessions/${sessionNumber}/images/${imageId}`,
  },
  staffShifts: {
    list: "/staff-shifts",
    create: "/staff-shifts",
    createBulk: "/staff-shifts/bulk",
    detail: (id: string) => `/staff-shifts/${id}`,
    update: (id: string) => `/staff-shifts/${id}`,
    delete: (id: string) => `/staff-shifts/${id}`,
  },
  treatmentCombos: {
    list: "/treatment-combos",
    create: "/treatment-combos",
    update: (id: string) => `/treatment-combos/${id}`,
    delete: (id: string) => `/treatment-combos/${id}`,
  },
  prescriptionFormulaTemplates: {
    list: "/prescription-formula-templates",
    create: "/prescription-formula-templates",
    detail: (id: string) => `/prescription-formula-templates/${id}`,
    update: (id: string) => `/prescription-formula-templates/${id}`,
    delete: (id: string) => `/prescription-formula-templates/${id}`,
  },
  consumables: {
    list: "/consumables",
    options: "/consumables/options",
    usage: "/consumables/usage",
    create: "/consumables",
    update: (id: string) => `/consumables/${id}`,
    stockIn: (id: string) => `/consumables/${id}/stock-in`,
    stockAdjust: (id: string) => `/consumables/${id}/stock-adjust`,
  },
  clinics: {
    list: "/clinics",
    options: "/clinics/options",
    create: "/clinics",
    update: (id: string) => `/clinics/${id}`,
    delete: (id: string) => `/clinics/${id}`,
  },
  roles: {
    list: "/roles",
    options: "/roles/options",
    create: "/roles",
    update: (id: string) => `/roles/${id}`,
    delete: (id: string) => `/roles/${id}`,
  },

  visitIndications: {
    pending: "/visit-indications/pending",
    decline: (visitId: string) =>
      `/visit-indications/visits/${visitId}/decline`,
  },
  treatmentSchedule: {
    upcoming: "/treatment-sessions/upcoming",
  },

  pharmacyOrders: {
    list: "/pharmacy-orders",
    detail: (id: string) => `/pharmacy-orders/${id}`,
    updateStatus: (id: string) => `/pharmacy-orders/${id}/status`,
    updateAddress: (id: string) => `/pharmacy-orders/${id}/address`,
    submitStep: (id: string, itemId: string) =>
      `/pharmacy-orders/${id}/items/${itemId}/attempts`,
    reviewStep: (id: string, attemptId: string) =>
      `/pharmacy-orders/${id}/attempts/${attemptId}/review`,
    acknowledgeChange: (id: string) =>
      `/pharmacy-orders/${id}/acknowledge-change`,
  },
  inventory: {
    lots: "/inventory/lots",
    lot: (id: string) => `/inventory/lots/${id}`,
    stock: "/inventory/stock",
    locations: "/inventory/locations",
    cabinetStock: "/inventory/cabinet-stock",
    transfers: "/inventory/transfers",
    transfer: (id: string) => `/inventory/transfers/${id}`,
    transferImages: (id: string) => `/inventory/transfers/${id}/images`,
    transferPost: (id: string) => `/inventory/transfers/${id}/post`,
    availability: "/inventory/availability",
    dispensableLots: "/inventory/dispensable-lots",
    alerts: "/inventory/alerts",
    climateLogs: "/inventory/climate-logs",
    stocktakeLots: "/inventory/stocktake-lots",
    stocktakes: "/inventory/stocktakes",
    lotTrace: "/inventory/lot-trace",
  },
  revenue: {
    summary: "/revenue/summary",
    payments: "/revenue/payments",
    export: "/revenue/payments/export",
  },
  dashboard: {
    me: "/dashboard/me",
    advisorPatients: "/dashboard/me/advisor-patients",
    assistantCheckIns: "/dashboard/me/assistant-check-ins",
  },

  patientVisits: {
    aiSuggest: (patientId: string) =>
      `/patients/${patientId}/visits/ai-suggest`,
    examSlip: (patientId: string, visitId: string) =>
      `/patients/${patientId}/visits/${visitId}/exam-slip`,
    pharmacyOrderActive: (patientId: string, visitId: string) =>
      `/patients/${patientId}/visits/${visitId}/pharmacy-orders/active`,
    pharmacyOrderReport: (patientId: string, visitId: string) =>
      `/patients/${patientId}/visits/${visitId}/pharmacy-orders`,
    pharmacyOrderCancel: (patientId: string, visitId: string) =>
      `/patients/${patientId}/visits/${visitId}/pharmacy-orders/active/cancel`,
  },
  processingFees: "/processing-fees",

  rooms: {
    list: "/rooms",
    options: "/rooms/options",
    board: "/rooms/board",
    create: "/rooms",
    update: (id: string) => `/rooms/${id}`,
    delete: (id: string) => `/rooms/${id}`,
  },
  floors: {
    list: "/floors",
    create: "/floors",
    update: (id: string) => `/floors/${id}`,
    delete: (id: string) => `/floors/${id}`,
  },
  beds: {
    move: (id: string) => `/beds/${id}/move`,
  },
  roomTypes: {
    list: "/room-types",
    create: "/room-types",
    update: (id: string) => `/room-types/${id}`,
    delete: (id: string) => `/room-types/${id}`,
  },
}

export default API_PATHS
