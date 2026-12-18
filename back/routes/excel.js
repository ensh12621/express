const express = require('express');
const router = express.Router();
const excelJs = require("exceljs");


let connection;
router.setConnection = (conn) => {
    connection = conn;
};


router.get('/student', async (req, res) => {
    const { } = req.query;
    try {
        let query = `SELECT * FROM STUDENT`;

        const result = await connection.execute(query);
        const columnNames = result.metaData.map(column => column.name);
        // 쿼리 결과를 JSON 형태로 변환
        let rows = result.rows.map(row => {
            // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
            const obj = {};
            columnNames.forEach((columnName, index) => {
                obj[columnName] = row[index];
            });
            return obj;
        });

        const workbook = new excelJs.Workbook();
        const sheet = workbook.addWorksheet("학생관리");
        
        
    

        // console.log([columnNames]);
        sheet.addRows([columnNames]);

        // console.log(result.rows);
        sheet.addRows(result.rows);

        sheet.getCell("A1").font= {
            bold: true,
            italic: true,
            size:20,
            color:{argb: "EEEEEE"}
        };

        sheet.getCell("A1").fill = {
            type:"pattern",
            pattern: "darkTrellis",
            bgColor: {argb: "22222222"}
        };
       
        sheet.mergeCells('A1:C1');

        sheet.getCell("A1").value = "학생 정보";
        sheet.getCell("A1").alignment = {
            horizontal : "center",
            vertical: "middle"
        };

        await workbook.xlsx.writeFile("student.xslx");

        res.json({
            result: "success",
            list: rows
        });
    } catch (error) {
        console.error('Error executing query', error);
        res.status(500).send('Error executing query');
    }
});

module.exports = router;