
import XLSX, { WorkBook } from "xlsx";

export class ExcelHelper{
    static readExcel(filePath: string, sheetName?: string): Record <string, string>[]{
        const workbook: WorkBook = XLSX.readFile(filePath);
        const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];// when sheet name is not given, so it will take the data from the 0 place
        return XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
        }
}