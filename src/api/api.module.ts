import { Module } from "@nestjs/common";
import { HospitalsModule } from "./hospitals/hospitals.module";
import { PolyclinicsModule } from "./polyclinics/polyclinics.module";
import { DepartmentsModule } from "./departments/departments.module";
import { HospitalizationsModule } from "./hospitalizations/hospitalizations.module";
import { OperationsModule } from "./operations/operations.module";
import { CabinetsModule } from "./cabinets/cabinets.module";
import { DoctorsModule } from "./doctors/doctors.module";
import { PatientsModule } from "./patients/patients.module";
import { LabsModule } from "./labs/labs.module";
import { PrismaModule, RenderModule } from "@app/common";
import { SpecialtiesModule } from "./specialties/specialties.module";
import { ServiceStaffModule } from "./service_staff/service_staff.module";
import { WardsModule } from "./wards/wards.module";
import { BuildingsModule } from "./buildings/buildings.module";
import { StaffModule } from "./staff/staff.module";
import { EmploymentModule } from "./employment/employment.module";
import { LabProfilesModule } from "./lab_profiles/lab_profiles.module";
import { LabContractsModule } from "./lab_contracts/lab_contracts.module";
import { LabTestsModule } from "./lab_tests/lab_tests.module";
import { AmbulatoryCardsModule } from "./ambulatory_cards/ambulatory_cards.module";
import { AmbulatoryVisitsModule } from "./ambulatory_visits/ambulatory_visits.module";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";

@Module({
	imports: [
		PrismaModule,
		RenderModule,
		HospitalsModule,
		PolyclinicsModule,
		DepartmentsModule,
		HospitalizationsModule,
		OperationsModule,
		CabinetsModule,
		DoctorsModule,
		PatientsModule,
		LabsModule,
		SpecialtiesModule,
		ServiceStaffModule,
		WardsModule,
		BuildingsModule,
		StaffModule,
		EmploymentModule,
		LabProfilesModule,
		LabContractsModule,
		LabTestsModule,
		AmbulatoryCardsModule,
		AmbulatoryVisitsModule,
		UsersModule,
		AuthModule,
	],
	exports: [
		HospitalsModule,
		PolyclinicsModule,
		DepartmentsModule,
		HospitalizationsModule,
		OperationsModule,
		CabinetsModule,
		DoctorsModule,
		PatientsModule,
		LabsModule,
		SpecialtiesModule,
		ServiceStaffModule,
		WardsModule,
		BuildingsModule,
		StaffModule,
		EmploymentModule,
		LabProfilesModule,
		LabContractsModule,
		LabTestsModule,
		AmbulatoryCardsModule,
		AmbulatoryVisitsModule,
		UsersModule,
		AuthModule,
	],
})
export class ApiModule {}
