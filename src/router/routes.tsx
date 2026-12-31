import { createBrowserRouter } from "react-router-dom"

import { AppointmentsPage } from "@/app/appointments/components/AppointmentsPage"
import LoginPage from "@/app/auth/LoginPage"
import { ConsumablesPage } from "@/app/consumables/components/ConsumablesPage"
import { DashboardPage } from "@/app/dashboard/components/DashboardPage"
import MedicalRecordList from "@/app/medical-records/components/MedicalRecordList"
import MedicalRecords from "@/app/medical-records/components/MedicalRecords"
import PatientCreatePage from "@/app/medical-records/components/PatientCreate/PatientCreatePage"
import ReferrersPage from "@/app/medical-records/components/Referrers/ReferrersPage"
import { MedicinesPage } from "@/app/medicines/components/MedicinesPage"
import { CabinetStockPage } from "@/app/inventory/components/CabinetStockPage"
import { InventoryPage } from "@/app/inventory/components/InventoryPage"
import { PharmacyOrdersPage } from "@/app/pharmacy-orders/components/PharmacyOrdersPage"
import { ConsultantQueuePage } from "@/app/consultant-queue/components/ConsultantQueuePage"
import { RevenueKpiPage } from "@/app/revenue/components/RevenueKpiPage"
import { PrescriptionFormulasPage } from "@/app/prescription-formulas/components/PrescriptionFormulasPage"
import { RoomBoardPage } from "@/app/rooms/components/RoomBoardPage"
import { RoomManagementPage } from "@/app/rooms/components/RoomManagementPage"
import SettingsPage from "@/app/settings/components/SettingsPage"
import { StaffSchedulesPage } from "@/app/staff-schedule/components/StaffSchedulesPage"
import { StandardMedicalRecord } from "@/app/standard-medical-record/components/StandardMedicalRecord"
import { TreatmentCombosPage } from "@/app/treatment-combos/components/TreatmentCombosPage"
import { TreatmentServices } from "@/app/treatment-services/components/TreatmentServices"
import { HomeRedirect } from "@/components/auth/HomeRedirect"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import MainLayout from "@/components/layouts/MainLayout"
import { ComingSoonPage } from "@/components/pages/coming-soon-page"
import { NotFoundPage } from "@/components/pages/not-found-page"
import { urlPaths } from "@/constants/urlPaths"

export const router = createBrowserRouter([
  {
    path: urlPaths.login,
    element: <LoginPage />,
  },
  {
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <HomeRedirect />,
      },
      {
        path: urlPaths.referrers,
        element: <ReferrersPage />,
      },
      {
        path: urlPaths.medicalRecordCreate,
        element: <PatientCreatePage />,
      },
      {
        path: urlPaths.medicalRecords(),
        element: <MedicalRecords />,
      },
      {
        path: urlPaths.medicalRecordList,
        element: <MedicalRecordList />,
      },
      {
        path: urlPaths.settings,
        element: <SettingsPage />,
      },
      {
        path: urlPaths.dashboard,
        element: <DashboardPage />,
      },
      {
        path: urlPaths.appointments,
        element: <AppointmentsPage />,
      },
      {
        path: urlPaths.staffSchedules,
        element: <StaffSchedulesPage />,
      },
      {
        path: urlPaths.patients,
        element: <MedicalRecords />,
      },
      {
        path: urlPaths.standardMedicalRecords,
        element: <StandardMedicalRecord />,
      },
      {
        path: urlPaths.treatmentServices,
        element: <TreatmentServices />,
      },
      {
        path: urlPaths.treatmentCombos,
        element: <TreatmentCombosPage />,
      },
      {
        path: urlPaths.revenueKpi,
        element: <RevenueKpiPage />,
      },
      {
        path: urlPaths.commissionPayroll,
        element: <ComingSoonPage title="Hoa Hồng & Lương" />,
      },
      {
        path: urlPaths.herbsProducts,
        element: <MedicinesPage />,
      },
      {
        path: urlPaths.prescriptionFormulas,
        element: <PrescriptionFormulasPage />,
      },
      { path: urlPaths.consumables, element: <ConsumablesPage /> },
      { path: urlPaths.pharmacyOrders, element: <PharmacyOrdersPage /> },
      { path: urlPaths.inventory, element: <InventoryPage /> },
      { path: urlPaths.cabinetStock, element: <CabinetStockPage /> },
      { path: urlPaths.consultantQueue, element: <ConsultantQueuePage /> },
      { path: urlPaths.roomBoard, element: <RoomBoardPage /> },
      { path: urlPaths.roomManagement, element: <RoomManagementPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
