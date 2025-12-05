import { Module } from "@nestjs/common";
import { ServiceStaffService } from "./service_staff.service";
import { ServiceStaffController } from "./service_staff.controller";
import { StaffModule } from "@api/staff/staff.module";

@Module({
	imports: [StaffModule],
	controllers: [ServiceStaffController],
	providers: [ServiceStaffService],
	exports: [ServiceStaffService],
})
export class ServiceStaffModule {}
