import { AmbulatoryCardsModule } from "@api/ambulatory_cards/ambulatory_cards.module";
import { AmbulatoryVisitsModule } from "@api/ambulatory_visits/ambulatory_visits.module";
import { AuthModule } from "@api/auth/auth.module";
import { BuildingsModule } from "@api/buildings/buildings.module";
import { CabinetsModule } from "@api/cabinets/cabinets.module";
import { DepartmentsModule } from "@api/departments/departments.module";
import { DoctorsModule } from "@api/doctors/doctors.module";
import { EmploymentModule } from "@api/employment/employment.module";
import { HospitalizationsModule } from "@api/hospitalizations/hospitalizations.module";
import { HospitalsModule } from "@api/hospitals/hospitals.module";
import { LabContractsModule } from "@api/lab_contracts/lab_contracts.module";
import { LabProfilesModule } from "@api/lab_profiles/lab_profiles.module";
import { LabTestsModule } from "@api/lab_tests/lab_tests.module";
import { LabsModule } from "@api/labs/labs.module";
import { OperationsModule } from "@api/operations/operations.module";
import { PatientsModule } from "@api/patients/patients.module";
import { PolyclinicsModule } from "@api/polyclinics/polyclinics.module";
import { ServiceStaffModule } from "@api/service_staff/service_staff.module";
import { SpecialtiesModule } from "@api/specialties/specialties.module";
import { StaffModule } from "@api/staff/staff.module";
import { UsersModule } from "@api/users/users.module";
import { WardsModule } from "@api/wards/wards.module";
import { RolesGuard, SessionAuthGuard } from "@app/common/guards";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD, RouterModule } from "@nestjs/core";
import { ApiModule } from "./api/api.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { CrudModule } from "./crud/crud.module";

@Module({
	imports: [
		ConfigModule.forRoot({
			envFilePath: ".env",
			isGlobal: true,
		}),
		RouterModule.register([
			{
				path: "api",
				module: ApiModule,
				children: [
					{ path: "hospitals", module: HospitalsModule },
					{ path: "polyclinics", module: PolyclinicsModule },
					{ path: "departments", module: DepartmentsModule },
					{ path: "hospitalizations", module: HospitalizationsModule },
					{ path: "operations", module: OperationsModule },
					{ path: "cabinets", module: CabinetsModule },
					{ path: "doctors", module: DoctorsModule },
					{ path: "patients", module: PatientsModule },
					{ path: "labs", module: LabsModule },
					{ path: "specialties", module: SpecialtiesModule },
					{ path: "service-staff", module: ServiceStaffModule },
					{ path: "wards", module: WardsModule },
					{ path: "buildings", module: BuildingsModule },
					{ path: "staff", module: StaffModule },
					{ path: "employment", module: EmploymentModule },
					{ path: "lab-profiles", module: LabProfilesModule },
					{ path: "lab-contracts", module: LabContractsModule },
					{ path: "lab-tests", module: LabTestsModule },
					{ path: "ambulatory-cards", module: AmbulatoryCardsModule },
					{ path: "ambulatory-visits", module: AmbulatoryVisitsModule },
					{ path: "users", module: UsersModule },
					{ path: "auth", module: AuthModule },
				],
			},
		]),
		ApiModule,
		CrudModule,
	],
	controllers: [AppController],
	providers: [AppService, { provide: APP_GUARD, useClass: SessionAuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
export class AppModule {}
