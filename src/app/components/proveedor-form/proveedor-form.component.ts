import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDividerModule } from '@angular/material/divider';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { ItopService, FormType } from '../../services/itop.service';
import { Ticket } from '../../models/ticket.model';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-proveedor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatRadioModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatToolbarModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatListModule,
    MatIconModule
  ],
  templateUrl: './proveedor-form.component.html',
  styleUrls: ['./proveedor-form.component.scss']
})
export class ProveedorFormComponent implements OnInit {
  clinicaForm: FormGroup;
  loading = false;
  uploadingFiles = false;
  selectedFiles: File[] = [];
  submitSuccess = false;
  responseData: any = null;
  
  // Options for dropdowns
  clinicas = [
    { value: 'administradora-paz-miranda-2005-c-a', label: 'ADMINISTRADORA PAZ MIRANDA 2005 C.A.' },
    { value: 'ascardio-asociacion-cardiovascular-centro-occidental', label: 'ASCARDIO (ASOCIACION CARDIOVASCULAR CENTRO OCCIDENTAL)' },
    { value: 'asista-servicio-c-a', label: 'ASISTA SERVICIO C.A.' },
    { value: 'asociacion-civil-madre-rafols', label: 'ASOCIACION CIVIL MADRE RAFOLS' },
    { value: 'aural-centros-auditivos-c-a', label: 'AURAL CENTROS AUDITIVOS C.A.' },
    { value: 'biodynamics-services-c-a', label: 'BIODYNAMICS SERVICES C.A.' },
    { value: 'brain-surgical-c-a', label: 'BRAIN SURGICAL C.A' },
    { value: 'braquiterapia-oncologica-san-roman-c-a', label: 'BRAQUITERAPIA ONCOLOGICA SAN ROMAN C.A.' },
    { value: 'calvarca-c-a', label: 'CALVARCA C.A.' },
    { value: 'carlos-luis-mora-villalobos', label: 'CARLOS LUIS MORA VILLALOBOS' },
    { value: 'centro-avanzado-de-cirugia-avanza-c-a', label: 'CENTRO AVANZADO DE CIRUGIA AVANZA C.A.' },
    { value: 'centro-cardiologico-dr-pimentel-c-a', label: 'CENTRO CARDIOLOGICO DR. PIMENTEL C.A.' },
    { value: 'centro-clinico-el-trebol-c-a', label: 'CENTRO CLINICO EL TREBOL C.A' },
    { value: 'centro-clinico-fenix-salud-c-a', label: 'CENTRO CLINICO FENIX SALUD C.A' },
    { value: 'centro-clinico-la-arboleda-c-a', label: 'CENTRO CLINICO LA ARBOLEDA C.A.' },
    { value: 'centro-clinico-medico-asesores-sabana-de-mendoza-c-a', label: 'CENTRO CLINICO MEDICO ASESORES SABANA DE MENDOZA C.A' },
    { value: 'centro-clinico-medicos-asesores-c-a', label: 'CENTRO CLINICO MEDICOS ASESORES C.A.' },
    { value: 'centro-clinico-naguanagua-c-a', label: 'CENTRO CLINICO NAGUANAGUA C.A.' },
    { value: 'centro-clinico-san-antonio-care-c-a', label: 'CENTRO CLINICO SAN ANTONIO CARE C.A' },
    { value: 'centro-clinico-santa-rosa-c-a', label: 'CENTRO CLINICO SANTA ROSA C.A.' },
    { value: 'centro-clinico-valentina-canabal-c-a', label: 'CENTRO CLINICO VALENTINA CANABAL C.A.' },
    { value: 'centro-clinico-vita-c-a', label: 'CENTRO CLINICO VITA C.A.' },
    { value: 'centro-de-cirugia-san-sebastian-c-a', label: 'CENTRO DE CIRUGIA SAN SEBASTIAN C.A.' },
    { value: 'centro-de-especialidades-anzoategui-c-a', label: 'CENTRO DE ESPECIALIDADES ANZOATEGUI C.A.' },
    { value: 'centro-de-especialidades-medicas-c-a', label: 'CENTRO DE ESPECIALIDADES MEDICAS C.A.' },
    { value: 'centro-de-especialidades-medicas-colina-c-a', label: 'CENTRO DE ESPECIALIDADES MEDICAS COLINA C.A.' },
    { value: 'centro-de-especialidades-medicas-didier-rojas-c-a', label: 'CENTRO DE ESPECIALIDADES MEDICAS DIDIER ROJAS C.A.' },
    { value: 'centro-de-especialidades-pediatricas-charatuy-c-a', label: 'CENTRO DE ESPECIALIDADES PEDIATRICAS CHARATUY C.A' },
    { value: 'centro-de-especialidades-quirurgicas-guacara-c-a-c-e-q-u-i-g-u-a-c-a', label: 'CENTRO DE ESPECIALIDADES QUIRURGICAS GUACARA C.A. (C.E.Q.U.I.G.U.A. C.A.)' },
    { value: 'centro-de-imagenologia-social-miranda-c-a', label: 'CENTRO DE IMAGENOLOGIA SOCIAL MIRANDA C.A.' },
    { value: 'centro-de-medicina-integral-medical-salud-c-a', label: 'CENTRO DE MEDICINA INTEGRAL MEDICAL SALUD C.A' },
    { value: 'centro-diagnostico-docente-las-mercedes-c-a', label: 'CENTRO DIAGNOSTICO DOCENTE LAS MERCEDES C.A.' },
    { value: 'centro-hospitalario-guayana-c-a', label: 'CENTRO HOSPITALARIO GUAYANA C.A.' },
    { value: 'centro-materno-infantil-la-maternidad-c-a', label: 'CENTRO MATERNO INFANTIL LA MATERNIDAD C.A' },
    { value: 'centro-medico-amazonas-c-a', label: 'CENTRO MEDICO AMAZONAS C.A' },
    { value: 'centro-medico-anaco-c-a', label: 'CENTRO MEDICO ANACO C.A.' },
    { value: 'centro-medico-briceno-c-a', label: 'CENTRO MEDICO BRICEÑO C.A.' },
    { value: 'centro-medico-c-a', label: 'CENTRO MEDICO C.A.' },
    { value: 'centro-medico-clinicare-c-a', label: 'CENTRO MEDICO CLINICARE C.A.' },
    { value: 'centro-medico-docente-virgen-del-valle-c-a', label: 'CENTRO MEDICO DOCENTE VIRGEN DEL VALLE C.A.' },
    { value: 'centro-medico-dr-jose-munoz-c-a', label: 'CENTRO MEDICO DR. JOSE MUÑOZ C.A.' },
    { value: 'centro-medico-el-valle-c-a-servicio-salud', label: 'CENTRO MEDICO EL VALLE C.A (SERVICIO SALUD)' },
    { value: 'centro-medico-la-candelaria-de-cua-c-a', label: 'CENTRO MEDICO LA CANDELARIA DE CUA C.A.' },
    { value: 'centro-medico-maracay-c-a', label: 'CENTRO MEDICO MARACAY C.A.' },
    { value: 'centro-medico-oriental-de-salud-cemos-c-a', label: 'CENTRO MEDICO ORIENTAL DE SALUD CEMOS C.A' },
    { value: 'centro-medico-orinoco-c-a', label: 'CENTRO MEDICO ORINOCO C.A.' },
    { value: 'centro-medico-orinokia-c-a', label: 'CENTRO MEDICO ORINOKIA C.A.' },
    { value: 'centro-medico-orituco-c-a', label: 'CENTRO MEDICO ORITUCO C A' },
    { value: 'centro-medico-paso-real-s-a', label: 'CENTRO MEDICO PASO REAL S.A.' },
    { value: 'centro-medico-provesalud-c-a', label: 'CENTRO MEDICO PROVESALUD C.A.' },
    { value: 'centro-medico-quirurgico-caicara-c-a', label: 'CENTRO MEDICO QUIRURGICO CAICARA C.A' },
    { value: 'centro-medico-quirurgico-higuerote-c-a', label: 'CENTRO MEDICO QUIRURGICO HIGUEROTE C.A.' },
    { value: 'centro-medico-santa-ana-c-a', label: 'CENTRO MEDICO SANTA ANA C.A.' },
    { value: 'centro-oftalmologico-alianza-c-a', label: 'CENTRO OFTALMOLOGICO ALIANZA C.A.' },
    { value: 'centro-oftalmologico-chuao-c-a', label: 'CENTRO OFTALMOLOGICO CHUAO C.A.' },
    { value: 'centro-oftalmologico-salud-visual', label: 'CENTRO OFTALMOLOGICO SALUD VISUAL' },
    { value: 'centro-oftalmologico-unare-c-a', label: 'CENTRO OFTALMOLOGICO UNARE C.A.' },
    { value: 'centro-poliespecialistico-day-hospital-c-a', label: 'CENTRO POLIESPECIALISTICO DAY HOSPITAL C.A' },
    { value: 'ceoval-uno-c-a', label: 'CEOVAL UNO C.A.' },
    { value: 'clinica-acosta-ortiz-ca', label: 'CLINICA ACOSTA ORTIZ CA' },
    { value: 'clinica-alfa-c-a', label: 'CLINICA ALFA C.A.' },
    { value: 'clinica-amazonia-c-a', label: 'CLINICA AMAZONIA C.A.' },
    { value: 'clinica-atias-hospitalizacion-y-servicios-ca', label: 'CLINICA ATIAS HOSPITALIZACION Y SERVICIOS CA' },
    { value: 'clinica-chilemex-c-a', label: 'CLINICA CHILEMEX C.A.' },
    { value: 'clinica-el-avila-c-a', label: 'CLINICA EL AVILA C.A.' },
    { value: 'clinica-humana', label: 'CLINICA HUMANA' },
    { value: 'clinica-idet-barquisimeto-c-a', label: 'CLINICA IDET BARQUISIMETO C.A.' },
    { value: 'clinica-la-coralia-2a-c-a', label: 'CLINICA LA CORALIA 2A C.A.' },
    { value: 'clinica-los-colorados-c-a', label: 'CLINICA LOS COLORADOS C.A.' },
    { value: 'clinica-los-sauces-c-a', label: 'CLINICA LOS SAUCES C.A.' },
    { value: 'clinica-medico-quirurgica-virgen-milagrosa-c-a', label: 'CLINICA MEDICO QUIRURGICA VIRGEN MILAGROSA C.A.' },
    { value: 'clinica-oftalmologica-santa-fe-c-a', label: 'CLINICA OFTALMOLOGICA SANTA FE C.A.' },
    { value: 'clinica-piedra-azul-c-a', label: 'CLINICA PIEDRA AZUL C.A.' },
    { value: 'clinica-puerto-ordaz-c-a', label: 'CLINICA PUERTO ORDAZ C.A.' },
    { value: 'clinica-quirurgica-razetti-c-a', label: 'CLINICA QUIRURGICA RAZETTI C.A.' },
    { value: 'clinica-san-pedro-s-a', label: 'CLINICA SAN PEDRO S.A.' },
    { value: 'clinica-santiago-de-leon-c-a', label: 'CLINICA SANTIAGO DE LEON C.A.' },
    { value: 'clinica-tierra-santa-c-a', label: 'CLINICA TIERRA SANTA C.A.' },
    { value: 'clinica-veneranda-a-c', label: 'CLINICA VENERANDA A.C.' },
    { value: 'clinicas-rescarven-chuao', label: 'CLINICAS RESCARVEN CHUAO' },
    { value: 'clinicas-san-miguel-c-a', label: 'CLINICAS SAN MIGUEL C.A.' },
    { value: 'clinicas-solumedica-c-a', label: 'CLINICAS SOLUMEDICA C.A.' },
    { value: 'comercial-cientifica-c-a', label: 'COMERCIAL CIENTIFICA C.A' },
    { value: 'compania-anonima', label: 'COMPAÑIA ANONIMA' },
    { value: 'del-sur-policlinica-c-a', label: 'DEL SUR POLICLINICA C.A.' },
    { value: 'fundacion-hospital-ortopedico-infantil', label: 'FUNDACION HOSPITAL ORTOPEDICO INFANTIL' },
    { value: 'grupo-medico-periflab-c-a', label: 'GRUPO MEDICO PERIFLAB C.A' },
    { value: 'grupo-medis-santa-fe-c-a', label: 'GRUPO MEDIS SANTA FE C.A.' },
    { value: 'hospital-clinicas-del-este-s-c', label: 'HOSPITAL CLINICAS DEL ESTE S.C' },
    { value: 'hospital-de-clinicas-caracas', label: 'HOSPITAL DE CLINICAS CARACAS' },
    { value: 'hospitalizacion-instituto-diagnostico-c-a', label: 'HOSPITALIZACION INSTITUTO DIAGNOSTICO C.A.' },
    { value: 'instituto-clinico-primero-de-mayo-c-a', label: 'INSTITUTO CLINICO PRIMERO DE MAYO C.A' },
    { value: 'instituto-de-espec-quirurgicas-los-mangos-c-a', label: 'INSTITUTO DE ESPEC. QUIRURGICAS LOS MANGOS C.A' },
    { value: 'instituto-medico-especializado-victoria-c-a', label: 'INSTITUTO MEDICO ESPECIALIZADO VICTORIA C.A.' },
    { value: 'ivid-c-a-instituto-venezolano-de-imagenologia-diagnostica', label: 'IVID, C.A INSTITUTO VENEZOLANO DE IMAGENOLOGIA DIAGNOSTICA' },
    { value: 'policlinica-urbaneta-c-a', label: 'POLICLINICA URBANETA C.A.' },
    { value: 'policlnicas-de-especialidades-punto-fijo', label: 'POLICLNICAS DE ESPECIALIDADES PUNTO FIJO' },
    { value: 'policlnicas-elohim-valencia-c-a', label: 'POLICLNICAS ELOHIM VALENCIA C.A' },
    { value: 'servicios-rondialab-c-a', label: 'SERVICIOS RONDIALAB C.A.' },
    { value: 'servicios-indiaglab-c-a', label: 'SERVICIOS INDIAGLAB C.A.' },
    { value: 'unidad-de-cirugia-centro-medico-buenaventura-cmb-c-a', label: 'UNIDAD DE CIRUGIA CENTRO MEDICO BUENAVENTURA CMB, C.A' },
    { value: 'unidad-quirurgica-del-centro', label: 'UNIDAD QUIRURGICA DEL CENTRO' },
    { value: 'veplo-c-a', label: 'VEPLO, C.A' },
    { value: 'vidamed-consultores-s-a', label: 'VIDAMED CONSULTORES, S.A' }
  ];
  
  tiposSolicitud = [
    { value: 'ingreso-qx-prioritario', label: 'Ingreso QX - Prioritario' },
    { value: 'ingreso-hosp', label: 'Ingreso HOSP' },
    { value: 'extension-qx-prioritaria', label: 'Extensión QX - Prioritaria' },
    { value: 'extension-hosp', label: 'Extensión HOSP' },
    { value: 'egreso', label: 'Egreso' },
    { value: 'reconsideracion-de-egreso', label: 'Reconsideración de egreso' },
    { value: 'reconsideracion', label: 'Reconsideración' }
  ];

  // Mapping of clinica values to caller_id values
  private clinicaToCallerIdMap: {[key: string]: number} = {
    'administradora-paz-miranda-2005-c-a': 426,
    'ascardio-asociacion-cardiovascular-centro-occidental': 427,
    'asista-servicio-c-a': 428,
    'asociacion-civil-madre-rafols': 429,
    'aural-centros-auditivos-c-a': 430,
    'biodynamics-services-c-a': 431,
    'brain-surgical-c-a': 432,
    'braquiterapia-oncologica-san-roman-c-a': 433,
    'calvarca-c-a': 434,
    'carlos-luis-mora-villalobos': 435,
    'centro-avanzado-de-cirugia-avanza-c-a': 436,
    'centro-cardiologico-dr-pimentel-c-a': 437,
    'centro-clinico-el-trebol-c-a': 438,
    'centro-clinico-fenix-salud-c-a': 439,
    'centro-clinico-la-arboleda-c-a': 440,
    'centro-clinico-medico-asesores-sabana-de-mendoza-c-a': 441,
    'centro-clinico-medicos-asesores-c-a': 442,
    'centro-clinico-naguanagua-c-a': 443,
    'centro-clinico-san-antonio-care-c-a': 444,
    'centro-clinico-santa-rosa-c-a': 445,
    'centro-clinico-valentina-canabal-c-a': 446,
    'centro-clinico-vita-c-a': 447,
    'centro-de-cirugia-san-sebastian-c-a': 448,
    'centro-de-especialidades-anzoategui-c-a': 449,
    'centro-de-especialidades-medicas-c-a': 450,
    'centro-de-especialidades-medicas-colina-c-a': 451,
    'centro-de-especialidades-medicas-didier-rojas-c-a': 452,
    'centro-de-especialidades-pediatricas-charatuy-c-a': 453,
    'centro-de-especialidades-quirurgicas-guacara-c-a-c-e-q-u-i-g-u-a-c-a': 454,
    'centro-de-imagenologia-social-miranda-c-a': 455,
    'centro-de-medicina-integral-medical-salud-c-a': 456,
    'centro-diagnostico-docente-las-mercedes-c-a': 457,
    'centro-hospitalario-guayana-c-a': 458,
    'centro-materno-infantil-la-maternidad-c-a': 459,
    'centro-medico-amazonas-c-a': 460,
    'centro-medico-anaco-c-a': 461,
    'centro-medico-briceno-c-a': 462,
    'centro-medico-c-a': 463,
    'centro-medico-clinicare-c-a': 464,
    'centro-medico-docente-virgen-del-valle-c-a': 465,
    'centro-medico-dr-jose-munoz-c-a': 466,
    'centro-medico-el-valle-c-a-servicio-salud': 467,
    'centro-medico-la-candelaria-de-cua-c-a': 468,
    'centro-medico-maracay-c-a': 469,
    'centro-medico-oriental-de-salud-cemos-c-a': 470,
    'centro-medico-orinoco-c-a': 471,
    'centro-medico-orinokia-c-a': 472,
    'centro-medico-orituco-c-a': 473,
    'centro-medico-paso-real-s-a': 474,
    'centro-medico-provesalud-c-a': 475,
    'centro-medico-quirurgico-caicara-c-a': 476,
    'centro-medico-quirurgico-higuerote-c-a': 477,
    'centro-medico-santa-ana-c-a': 478,
    'centro-oftalmologico-alianza-c-a': 479,
    'centro-oftalmologico-chuao-c-a': 480,
    'centro-oftalmologico-salud-visual': 481,
    'centro-oftalmologico-unare-c-a': 482,
    'centro-poliespecialistico-day-hospital-c-a': 483,
    'ceoval-uno-c-a': 484,
    'clinica-acosta-ortiz-ca': 485,
    'clinica-alfa-c-a': 486,
    'clinica-amazonia-c-a': 487,
    'clinica-atias-hospitalizacion-y-servicios-ca': 488,
    'clinica-chilemex-c-a': 489,
    'clinica-el-avila-c-a': 490,
    'clinica-humana': 491,
    'clinica-idet-barquisimeto-c-a': 492,
    'clinica-la-coralia-2a-c-a': 493,
    'clinica-los-colorados-c-a': 494,
    'clinica-los-sauces-c-a': 495,
    'clinica-medico-quirurgica-virgen-milagrosa-c-a': 496,
    'clinica-oftalmologica-santa-fe-c-a': 497,
    'clinica-piedra-azul-c-a': 498,
    'clinica-puerto-ordaz-c-a': 499,
    'clinica-quirurgica-razetti-c-a': 500,
    'clinica-san-pedro-s-a': 501,
    'clinica-santiago-de-leon-c-a': 502,
    'clinica-tierra-santa-c-a': 503,
    'clinica-veneranda-a-c': 504,
    'clinicas-rescarven-chuao': 505,
    'clinicas-san-miguel-c-a': 506,
    'clinicas-solumedica-c-a': 507,
    'comercial-cientifica-c-a': 508,
    'compania-anonima': 509,
    'del-sur-policlinica-c-a': 513,
    'fundacion-hospital-ortopedico-infantil': 514,
    'grupo-medico-periflab-c-a': 515,
    'grupo-medis-santa-fe-c-a': 516,
    'hospital-clinicas-del-este-s-c': 517,
    'hospital-de-clinicas-caracas': 518,
    'hospitalizacion-instituto-diagnostico-c-a': 519,
    'instituto-clinico-primero-de-mayo-c-a': 520,
    'instituto-de-espec-quirurgicas-los-mangos-c-a': 520,
    'instituto-medico-especializado-victoria-c-a': 521,
    'ivid-c-a-instituto-venezolano-de-imagenologia-diagnostica': 522,
    'policlinica-urbaneta-c-a': 523,
    'policlnicas-de-especialidades-punto-fijo': 524,
    'policlnicas-elohim-valencia-c-a': 525,
    'servicios-rondialab-c-a': 526,
    'servicios-indiaglab-c-a': 525,
    'unidad-de-cirugia-centro-medico-buenaventura-cmb-c-a': 527,
    'unidad-quirurgica-del-centro': 528,
    'veplo-c-a': 529,
    'vidamed-consultores-s-a': 530
  };
  
  // Mapping of clinica values to org_id values
  private clinicaToOrgIdMap: {[key: string]: number} = {
    'administradora-paz-miranda-2005-c-a': 58,
    'ascardio-asociacion-cardiovascular-centro-occidental': 59,
    'asista-servicio-c-a': 60,
    'asociacion-civil-madre-rafols': 61,
    'aural-centros-auditivos-c-a': 62,
    'biodynamics-services-c-a': 63,
    'brain-surgical-c-a': 64,
    'braquiterapia-oncologica-san-roman-c-a': 65,
    'calvarca-c-a': 66,
    'carlos-luis-mora-villalobos': 67,
    'centro-avanzado-de-cirugia-avanza-c-a': 68,
    'centro-cardiologico-dr-pimentel-c-a': 69,
    'centro-clinico-el-trebol-c-a': 70,
    'centro-clinico-fenix-salud-c-a': 71,
    'centro-clinico-la-arboleda-c-a': 72,
    'centro-clinico-medico-asesores-sabana-de-mendoza-c-a': 73,
    'centro-clinico-medicos-asesores-c-a': 74,
    'centro-clinico-naguanagua-c-a': 75,
    'centro-clinico-san-antonio-care-c-a': 76,
    'centro-clinico-santa-rosa-c-a': 77,
    'centro-clinico-valentina-canabal-c-a': 78,
    'centro-clinico-vita-c-a': 79,
    'centro-de-cirugia-san-sebastian-c-a': 80,
    'centro-de-especialidades-anzoategui-c-a': 81,
    'centro-de-especialidades-medicas-c-a': 82,
    'centro-de-especialidades-medicas-colina-c-a': 83,
    'centro-de-especialidades-medicas-didier-rojas-c-a': 84,
    'centro-de-especialidades-pediatricas-charatuy-c-a': 85,
    'centro-de-especialidades-quirurgicas-guacara-c-a-c-e-q-u-i-g-u-a-c-a': 86,
    'centro-de-imagenologia-social-miranda-c-a': 87,
    'centro-de-medicina-integral-medical-salud-c-a': 88,
    'centro-diagnostico-docente-las-mercedes-c-a': 89,
    'centro-hospitalario-guayana-c-a': 90,
    'centro-materno-infantil-la-maternidad-c-a': 91,
    'centro-medico-amazonas-c-a': 92,
    'centro-medico-anaco-c-a': 93,
    'centro-medico-briceno-c-a': 94,
    'centro-medico-c-a': 95,
    'centro-medico-clinicare-c-a': 96,
    'centro-medico-docente-virgen-del-valle-c-a': 97,
    'centro-medico-dr-jose-munoz-c-a': 98,
    'centro-medico-el-valle-c-a-servicio-salud': 99,
    'centro-medico-la-candelaria-de-cua-c-a': 100,
    'centro-medico-maracay-c-a': 101,
    'centro-medico-oriental-de-salud-cemos-c-a': 102,
    'centro-medico-orinoco-c-a': 103,
    'centro-medico-orinokia-c-a': 104,
    'centro-medico-orituco-c-a': 105,
    'centro-medico-paso-real-s-a': 106,
    'centro-medico-provesalud-c-a': 107,
    'centro-medico-quirurgico-caicara-c-a': 108,
    'centro-medico-quirurgico-higuerote-c-a': 109,
    'centro-medico-santa-ana-c-a': 110,
    'centro-oftalmologico-alianza-c-a': 111,
    'centro-oftalmologico-chuao-c-a': 112,
    'centro-oftalmologico-salud-visual': 113,
    'centro-oftalmologico-unare-c-a': 114,
    'centro-poliespecialistico-day-hospital-c-a': 116,
    'ceoval-uno-c-a': 117,
    'clinica-acosta-ortiz-ca': 118,
    'clinica-alfa-c-a': 119,
    'clinica-amazonia-c-a': 120,
    'clinica-atias-hospitalizacion-y-servicios-ca': 121,
    'clinica-chilemex-c-a': 122,
    'clinica-el-avila-c-a': 123,
    'clinica-humana': 27,
    'clinica-idet-barquisimeto-c-a': 124,
    'clinica-la-coralia-2a-c-a': 125,
    'clinica-los-colorados-c-a': 126,
    'clinica-los-sauces-c-a': 127,
    'clinica-medico-quirurgica-virgen-milagrosa-c-a': 128,
    'clinica-oftalmologica-santa-fe-c-a': 129,
    'clinica-piedra-azul-c-a': 130,
    'clinica-puerto-ordaz-c-a': 131,
    'clinica-quirurgica-razetti-c-a': 132,
    'clinica-san-pedro-s-a': 133,
    'clinica-santiago-de-leon-c-a': 134,
    'clinica-tierra-santa-c-a': 135,
    'clinica-veneranda-a-c': 136,
    'clinicas-rescarven-chuao': 137,
    'clinicas-san-miguel-c-a': 138,
    'clinicas-solumedica-c-a': 139,
    'comercial-cientifica-c-a': 140,
    'compania-anonima': 115,
    'del-sur-policlinica-c-a': 141,
    'fundacion-hospital-ortopedico-infantil': 142,
    'grupo-medico-periflab-c-a': 143,
    'grupo-medis-santa-fe-c-a': 144,
    'hospital-clinicas-del-este-s-c': 145,
    'hospital-de-clinicas-caracas': 146,
    'hospitalizacion-instituto-diagnostico-c-a': 147,
    'instituto-clinico-primero-de-mayo-c-a': 57,
    'instituto-de-espec-quirurgicas-los-mangos-c-a': 148,
    'instituto-medico-especializado-victoria-c-a': 149,
    'ivid-c-a-instituto-venezolano-de-imagenologia-diagnostica': 148,
    'policlinica-urbaneta-c-a': 149,
    'policlnicas-de-especialidades-punto-fijo': 150,
    'policlnicas-elohim-valencia-c-a': 151,
    'servicios-indiaglab-c-a': 152,
    'servicios-rondialab-c-a': 152,
    'unidad-de-cirugia-centro-medico-buenaventura-cmb-c-a': 153,
    'unidad-quirurgica-del-centro': 154,
    'veplo-c-a': 154,
    'vidamed-consultores-s-a': 155
  };

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private itopService: ItopService,
    private snackBar: MatSnackBar
  ) {
    this.clinicaForm = this.formBuilder.group({
      // Correo de la clínica
      correo_clinica: ['', [Validators.required, Validators.email]],
      
      // Datos del titular y paciente
      cedula_titular: ['', Validators.required],
      cedula_paciente: ['', Validators.required],
      
      // Datos del siniestro
      numero_siniestro: ['', Validators.required],
      
      // Datos del paciente
      nombre_paciente: ['', Validators.required],
      
      // Datos de la clínica y tipo de solicitud
      clinica: ['', Validators.required],
      tipo_solicitud: ['', Validators.required],
      
      // Descripción de la solicitud
      descripcion_solicitud: ['', Validators.required],
      
      // Términos y condiciones
      agree_terms: [false, Validators.requiredTrue]
    });
  }

  ngOnInit(): void {
    // No additional initialization needed
  }
  
  /**
   * Handle file input change
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    
    if (input.files) {
      // Convert FileList to array
      const fileArray = Array.from(input.files);
      
      // Filter files by size (max 3MB) and valid types
      const validFiles: File[] = [];
      const invalidFiles: { file: File, reason: string }[] = [];
      
      const maxSizeBytes = 50 * 1024 * 1024; // 50MB
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      
      fileArray.forEach(file => {
        if (file.size > maxSizeBytes) {
          invalidFiles.push({ file, reason: 'size' });
        } else if (!validTypes.includes(file.type)) {
          invalidFiles.push({ file, reason: 'type' });
        } else {
          validFiles.push(file);
        }
      });
      
      // Add valid files to selected files
      this.selectedFiles = [...this.selectedFiles, ...validFiles];
      
      // Show error for invalid files
      if (invalidFiles.length > 0) {
        const sizeErrors = invalidFiles.filter(item => item.reason === 'size');
        const typeErrors = invalidFiles.filter(item => item.reason === 'type');
        
        let errorMessage = '';
        
        if (sizeErrors.length > 0) {
          errorMessage += `${sizeErrors.length} archivo(s) exceden el tamaño máximo de 50MB. `;
        }
        
        if (typeErrors.length > 0) {
          errorMessage += `${typeErrors.length} archivo(s) tienen un formato no válido. `;
        }
        
        this.snackBar.open(errorMessage, 'Cerrar', {
          duration: 5000
        });
      }
      
      // Clear the input to allow selecting the same file again
      input.value = '';
    }
  }
  
  /**
   * Remove a file from the selected files list
   */
  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
  }
  
  /**
   * Submit the form
   */
  onSubmit(): void {
    if (this.clinicaForm.invalid) {
      // Mark all fields as touched to trigger validation styling
      Object.keys(this.clinicaForm.controls).forEach(key => {
        this.clinicaForm.get(key)?.markAsTouched();
      });
      
      this.snackBar.open('Por favor complete todos los campos requeridos', 'Cerrar', {
        duration: 5000
      });
      return;
    }
    
    this.loading = true;
    
    // Get the selected clinica value and its corresponding caller_id and org_id
    const selectedClinicaValue = this.clinicaForm.value.clinica;
    const callerId = this.getCallerIdForClinica(selectedClinicaValue);
    const orgId = this.getOrgIdForClinica(selectedClinicaValue);
    
    // Prepare the data in the format expected by the service
    const ticketData: Ticket = {
      // Map form fields to ticket fields
      emailClinica: this.clinicaForm.value.correo_clinica,
      cedulaTitular: this.clinicaForm.value.cedula_titular,
      cedulaPaciente: this.clinicaForm.value.cedula_paciente,
      siniestro: this.clinicaForm.value.numero_siniestro,
      nomPaciente: this.clinicaForm.value.nombre_paciente,
      clinica: this.getClinicaLabel(this.clinicaForm.value.clinica), // Get the label, not the value
      tipoSolicitud: this.getTipoSolicitudLabel(this.clinicaForm.value.tipo_solicitud), // Get the label, not the value
      solicitud: this.clinicaForm.value.descripcion_solicitud,
      // Add title and description
      title: `Solicitud: ${this.getTipoSolicitudLabel(this.clinicaForm.value.tipo_solicitud)} - ${this.clinicaForm.value.nombre_paciente}`,
      description: `Solicitud de ${this.getTipoSolicitudLabel(this.clinicaForm.value.tipo_solicitud)} para ${this.clinicaForm.value.nombre_paciente}`,
      // Add caller_id and org_id for the selected clinica
      caller_id: callerId ? callerId.toString() : undefined,
      org_id: orgId ? orgId.toString() : undefined
    };
    
    console.log('Sending ticket data:', ticketData);
    
    // Send the data to the service - always use PROVEEDOR form type
    this.itopService.createTicket(ticketData, FormType.PROVEEDOR).subscribe({
      next: (response) => {
        console.log('Ticket created successfully:', response);
        this.responseData = response;
        
        // If the ticket was created successfully and we have files to upload
        if (response.code === 0 && response.objects && this.selectedFiles.length > 0) {
          // Get the ticket ID from the response
          const ticketId = this.getTicketIdFromResponse(response);
          
          if (ticketId) {
            // Upload attachments
            this.uploadFiles(ticketId);
          } else {
            this.loading = false;
            this.submitSuccess = true;
            this.showSuccessMessage();
          }
        } else {
          this.loading = false;
          this.submitSuccess = true;
          this.showSuccessMessage();
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error creating ticket:', error);
        
        const errorMessage = this.getSafeErrorMessage(error);
        
        this.snackBar.open(errorMessage, 'Cerrar', {
          duration: 10000
        });
      }
    });
  }
  
  // Extract ticket ID from the response
  getTicketIdFromResponse(response: any): number | null {
    try {
      // Loop through the objects to find the first UserRequest
      for (const key in response.objects) {
        if (key.startsWith('UserRequest::')) {
          return parseInt(key.split('::')[1], 10);
        }
      }
    } catch (error) {
      console.error('Error extracting ticket ID:', error);
    }
    return null;
  }
  
  /**
   * Upload files to the ticket
   */
  uploadFiles(ticketId: number): void {
    this.uploadingFiles = true;
    console.log(`Uploading ${this.selectedFiles.length} files to ticket ${ticketId}`);
    
    // Create an array of observables for each file upload
    const uploadObservables = this.selectedFiles.map(file => 
      this.itopService.uploadAttachment(file, ticketId).pipe(
        catchError(error => {
          console.error(`Error uploading file ${file.name}:`, error);
          // Return a placeholder for failed uploads to continue with other files
          return of({ error: true, file: file.name });
        })
      )
    );
    
    // Upload all files concurrently
    forkJoin(uploadObservables).subscribe({
      next: (results) => {
        console.log('All files processed:', results);
        this.uploadingFiles = false;
        this.loading = false;
        this.submitSuccess = true;
        
        // Check for any upload errors
        const failedUploads = results.filter((result: any) => result.error);
        
        if (failedUploads.length > 0) {
          // Some uploads failed
          this.snackBar.open(`Solicitud enviada, pero ${failedUploads.length} archivos no pudieron adjuntarse.`, 'Cerrar', {
            duration: 7000
          });
        } else {
          // All uploads succeeded
          this.showSuccessMessage();
        }
      },
      error: (error) => {
        console.error('Error uploading files:', error);
        this.uploadingFiles = false;
        this.loading = false;
        this.submitSuccess = true;
        this.snackBar.open(this.getSafeErrorMessage(error), 'Cerrar', {
          duration: 5000
        });
      }
    });
  }
  
  /**
   * Show success message and reset form
   */
  showSuccessMessage(): void {
    this.snackBar.open('Solicitud clínica enviada exitosamente!', 'Cerrar', {
      duration: 5000
    });
    this.clinicaForm.reset({
      agree_terms: false
    });
    this.selectedFiles = [];
  }

  /**
   * Helper method to get the label for a tipoSolicitud value
   */
  getTipoSolicitudLabel(value: string): string {
    if (!value) return '';
    
    const found = this.tiposSolicitud.find(tipo => tipo.value === value);
    return found ? found.label : value;
  }
  
  /**
   * Helper method to get the label for a clinica value
   */
  getClinicaLabel(value: string): string {
    if (!value) return '';
    
    const found = this.clinicas.find(clinica => clinica.value === value);
    return found ? found.label : value;
  }

  /**
   * Helper method to get the caller_id for a clinica value
   */
  getCallerIdForClinica(value: string): number | null {
    if (!value) return null;
    
    const callerId = this.clinicaToCallerIdMap[value];
    return callerId || null;
  }

  /**
   * Helper method to get the org_id for a clinica value
   */
  getOrgIdForClinica(value: string): number | null {
    if (!value) return null;
    
    const orgId = this.clinicaToOrgIdMap[value];
    return orgId || null;
  }

  /**
   * Sanitizes error messages to provide user-friendly Spanish messages
   * without exposing sensitive information like tokens or technical details
   */
  private getSafeErrorMessage(error: any): string {
    // Default friendly message in Spanish
    const defaultMessage = 'Ha ocurrido un error al procesar su solicitud. Por favor, inténtelo de nuevo más tarde.';
    
    // If no error object, return default
    if (!error) {
      return defaultMessage;
    }

    // Check for common HTTP status codes and provide appropriate Spanish messages
    if (error.status) {
      switch (error.status) {
        case 0:
        case 504:
        case 502:
        case 503:
          return 'Error de conexión con el servidor. Por favor, verifique su conexión a internet e inténtelo nuevamente.';
        case 400:
          return 'Los datos enviados no son válidos. Por favor, revise la información ingresada.';
        case 401:
        case 403:
          return 'Error de autenticación. Por favor, recargue la página e inténtelo nuevamente.';
        case 404:
          return 'Servicio no encontrado. Por favor, contacte al administrador del sistema.';
        case 500:
          return 'Error interno del servidor. Por favor, inténtelo más tarde o contacte al soporte técnico.';
        case 413:
          return 'Los archivos adjuntos son demasiado grandes. Por favor, reduzca el tamaño de los archivos.';
        default:
          return defaultMessage;
      }
    }

    // Always check if the error message contains sensitive information first
    if (error.message && typeof error.message === 'string') {
      // If the error message contains sensitive info, don't use it
      if (this.containsSensitiveInfo(error.message)) {
        console.error('Filtered sensitive error message:', error.message);
        return defaultMessage;
      }
      
      // Safe to check for patterns in non-sensitive messages
      const message = error.message.toLowerCase();
      
      // Network-related errors
      if (message.includes('network') || message.includes('connection') || message.includes('timeout')) {
        return 'Error de conexión. Por favor, verifique su conexión a internet e inténtelo nuevamente.';
      }
      
      // Authentication-related errors (but don't expose token details)
      if (message.includes('auth') || message.includes('unauthorized')) {
        return 'Error de autenticación. Por favor, recargue la página e inténtelo nuevamente.';
      }
      
      // Validation errors
      if (message.includes('validation') || message.includes('invalid')) {
        return 'Los datos ingresados no son válidos. Por favor, revise la información.';
      }
      
      // File-related errors
      if (message.includes('file') || message.includes('upload')) {
        return 'Error al procesar los archivos adjuntos. Verifique que los archivos sean válidos y no excedan 50MB.';
      }
    }

    // Check API error messages but filter sensitive content
    if (error.error && error.error.message && typeof error.error.message === 'string') {
      const apiMessage = error.error.message;
      // Only use API message if it doesn't contain sensitive information
      if (!this.containsSensitiveInfo(apiMessage)) {
        return apiMessage;
      }
    }

    // Log the actual error for debugging (but not shown to user)
    console.error('Original error details (for debugging):', error);
    
    return defaultMessage;
  }

  /**
   * Checks if a message contains potentially sensitive information
   */
  private containsSensitiveInfo(message: string): boolean {
    if (!message || typeof message !== 'string') {
      return false;
    }
    
    const lowerMessage = message.toLowerCase();
    const sensitivePatterns = [
      // Authentication tokens and credentials
      'token',
      'auth_token',
      'auth_user',
      'auth_pwd',
      'password',
      'secret',
      'authorization',
      'bearer',
      'basic ',
      // URLs and API endpoints  
      'http://',
      'https://',
      'webservices/',
      'rest.php',
      '.com/',
      '.net/',
      '.org/',
      // URL parameters that might contain sensitive data
      '?version=',
      '&auth_token=',
      '&json_data=',
      'lamundialdeseguros.com',
      // Error message patterns that expose internal details
      'http failure response for',
      'unknown error',
      'failed to fetch'
    ];
    
    return sensitivePatterns.some(pattern => lowerMessage.includes(pattern));
  }
} 