package com.drexcel.excel;

import com.drexcel.entity.*;
import com.drexcel.repository.*;
import org.apache.poi.ss.usermodel.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExcelExportServiceTest {

    @Mock
    private ReportingPeriodRepository reportingPeriodRepository;

    @Mock
    private DoctorRepository doctorRepository;

    @Mock
    private MonthlyReportRepository monthlyReportRepository;

    @Mock
    private Patient40PlusDataRepository patient40PlusDataRepository;

    @Mock
    private OpdDataRepository opdDataRepository;

    @Mock
    private SchoolDataRepository schoolDataRepository;

    @Mock
    private ExtensionDataRepository extensionDataRepository;

    @Mock
    private StudentRefractionRecordRepository studentRefractionRecordRepository;

    @Mock
    private CampEntryRepository campEntryRepository;

    @Mock
    private CataractTargetRepository cataractTargetRepository;

    @InjectMocks
    private ExcelExportService excelExportService;

    @Test
    void testSheet4ColumnsAndDataProperlyAligned() throws Exception {
        ReportingPeriod period = ReportingPeriod.builder()
                .id(2L)
                .month(11)
                .year(2026)
                .status(ReportingPeriod.PeriodStatus.OPEN)
                .build();

        when(reportingPeriodRepository.findByMonthAndYear(11, 2026)).thenReturn(Optional.of(period));

        Doctor doc1 = Doctor.builder()
                .id(1L)
                .name("KIRAN CHAVAN")
                .workingStation("R.H DHAMNGAON RAILWAY")
                .block("DHAMGAON RLY")
                .facilityType("R.H")
                .displayOrder(1)
                .build();

        Doctor doc2 = Doctor.builder()
                .id(2L)
                .name("KAMINI KHADSE")
                .workingStation("R.H CHANDUR RAILWAY")
                .block("CHANDUR RLY")
                .facilityType("R.H")
                .displayOrder(2)
                .build();

        when(doctorRepository.findAllByOrderByDisplayOrder()).thenReturn(List.of(doc1, doc2));

        MonthlyReport report1 = MonthlyReport.builder()
                .id(101L)
                .doctor(doc1)
                .period(period)
                .status(MonthlyReport.ReportStatus.SUBMITTED)
                .build();

        when(monthlyReportRepository.findByDoctorIdAndPeriodId(1L, 2L)).thenReturn(Optional.of(report1));
        when(monthlyReportRepository.findByDoctorIdAndPeriodId(2L, 2L)).thenReturn(Optional.empty());

        ExtensionData extData = ExtensionData.builder()
                .id(1L)
                .report(report1)
                .preVaLt636(3)
                .preVa624To636(2)
                .preVa612To624(1)
                .preVa66To612(4)
                .postVaLt636(0)
                .postVa624To636(1)
                .postVa612To624(2)
                .postVa66To612(3)
                .convVaLt636(0)
                .convVa624To636(0)
                .convVa612To624(0)
                .convVa66To612(0)
                .build();

        when(extensionDataRepository.findByReportId(101L)).thenReturn(Optional.of(extData));

        byte[] bytes = excelExportService.generateWorkbook(11, 2026);
        assertNotNull(bytes);
        assertTrue(bytes.length > 0);

        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(bytes))) {
            Sheet sheet4 = wb.getSheet("4) C-EXTENSION");
            assertNotNull(sheet4);

            // Month title check (Row 3, index 2)
            Row row3 = sheet4.getRow(2);
            assertEquals("MONTH :- NOVEMBER 2026", row3.getCell(2).getStringCellValue());

            // Row 6 (Doctor 1, index 5)
            Row row6 = sheet4.getRow(5);
            // Column A should be blank/empty
            Cell cellA = row6.getCell(0);
            assertTrue(cellA == null || cellA.getCellType() == CellType.BLANK || cellA.getStringCellValue().isEmpty());

            // Column B: Sr No (1)
            assertEquals(1.0, row6.getCell(1).getNumericCellValue());
            // Column C: Block
            assertEquals("DHAMGAON RLY", row6.getCell(2).getStringCellValue());
            // Column D: Facility Type
            assertEquals("R.H", row6.getCell(3).getStringCellValue());
            // Column E: Doctor Name
            assertEquals("KIRAN CHAVAN", row6.getCell(4).getStringCellValue());
            // Column F: Place of Posting
            assertEquals("R.H DHAMNGAON RAILWAY", row6.getCell(5).getStringCellValue());

            // Data columns: Pre-correction (G..J, indices 6..9)
            assertEquals(3.0, row6.getCell(6).getNumericCellValue());
            assertEquals(2.0, row6.getCell(7).getNumericCellValue());
            assertEquals(1.0, row6.getCell(8).getNumericCellValue());
            assertEquals(4.0, row6.getCell(9).getNumericCellValue());

            // Post-correction (L..O, indices 11..14)
            assertEquals(0.0, row6.getCell(11).getNumericCellValue());
            assertEquals(1.0, row6.getCell(12).getNumericCellValue());
            assertEquals(2.0, row6.getCell(13).getNumericCellValue());
            assertEquals(3.0, row6.getCell(14).getNumericCellValue());

            // Row 7 (Doctor 2, no submission - must be zeros, NOT leftover template data)
            Row row7 = sheet4.getRow(6);
            assertEquals(2.0, row7.getCell(1).getNumericCellValue());
            assertEquals("CHANDUR RLY", row7.getCell(2).getStringCellValue());
            assertEquals("R.H", row7.getCell(3).getStringCellValue());
            assertEquals("KAMINI KHADSE", row7.getCell(4).getStringCellValue());
            assertEquals("R.H CHANDUR RAILWAY", row7.getCell(5).getStringCellValue());

            // Pre-correction should be 0, not old template sample
            assertEquals(0.0, row7.getCell(6).getNumericCellValue());
            assertEquals(0.0, row7.getCell(7).getNumericCellValue());
            assertEquals(0.0, row7.getCell(8).getNumericCellValue());
            assertEquals(0.0, row7.getCell(9).getNumericCellValue());
        }
    }

    @Test
    void testSheets1And2HaveNoTrailingEmptyRows() throws Exception {
        ReportingPeriod period = ReportingPeriod.builder()
                .id(2L)
                .month(11)
                .year(2026)
                .status(ReportingPeriod.PeriodStatus.OPEN)
                .build();

        when(reportingPeriodRepository.findByMonthAndYear(11, 2026)).thenReturn(Optional.of(period));
        when(doctorRepository.findAllByOrderByDisplayOrder()).thenReturn(List.of());

        byte[] bytes = excelExportService.generateWorkbook(11, 2026);
        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(bytes))) {
            Sheet sheet1 = wb.getSheet("1) 40+ PATIENTS");
            assertNotNull(sheet1);
            assertEquals(30, sheet1.getLastRowNum()); // 31 rows (index 0..30)
            assertEquals("SUM(C6:C30)", sheet1.getRow(30).getCell(2).getCellFormula());

            Sheet sheet2 = wb.getSheet("2) OPD REPORT");
            assertNotNull(sheet2);
            assertEquals(30, sheet2.getLastRowNum()); // 31 rows (index 0..30)
            assertEquals("SUM(C6:C30)", sheet2.getRow(30).getCell(2).getCellFormula());
        }
    }
}
