import { Navigate } from "react-router-dom"
import { BedDouble, DoorOpen, Layers } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { userHasAnyPermission } from "@/lib/permissions"
import { useAuthStore } from "@/stores/auth-store"

import { FloorsSection } from "./FloorsSection"
import { RoomListSection } from "./RoomListSection"
import { RoomTypesSection } from "./RoomTypesSection"

/** Quản trị › Quản lý phòng: loại phòng (dùng chung), tầng và phòng của cơ sở đang chọn. */
export function RoomManagementPage() {
  const currentUser = useAuthStore((state) => state.user)
  const { activeClinicId, activeClinic } = useActiveClinic()
  const clinicName = activeClinic?.name ?? null

  if (
    currentUser &&
    !userHasAnyPermission(currentUser, [PERMISSIONS.SETTINGS_ROOMS])
  ) {
    return <Navigate to={urlPaths.medicalRecordList} replace />
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white p-6">
      <h1 className="mb-4 text-lg font-bold text-slate-800">Quản lý phòng</h1>

      <Tabs defaultValue="rooms">
        <TabsList className="mb-4">
          <TabsTrigger value="room-types" className="gap-1.5">
            <BedDouble className="h-4 w-4" /> Loại phòng
          </TabsTrigger>
          <TabsTrigger value="floors" className="gap-1.5">
            <Layers className="h-4 w-4" /> Tầng
          </TabsTrigger>
          <TabsTrigger value="rooms" className="gap-1.5">
            <DoorOpen className="h-4 w-4" /> Phòng
          </TabsTrigger>
        </TabsList>

        <TabsContent value="room-types">
          <RoomTypesSection />
        </TabsContent>

        <TabsContent value="floors">
          <FloorsSection clinicId={activeClinicId} clinicName={clinicName} />
        </TabsContent>

        <TabsContent value="rooms">
          <RoomListSection clinicId={activeClinicId} clinicName={clinicName} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
