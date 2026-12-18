const express = require('express');
const cors = require('cors');
const path = require('path');
// const oracledb = require('oracledb');
const db = require("./db");
var QRCode = require('qrcode')
var cron = require("node-cron");

const studentRouter = require("./routes/student");
const professorRouter = require("./routes/professor");
const userRouter = require("./routes/user");
const excelRouter = require("./routes/excel");

const app = express();
app.use(cors());

app.use(express.json())

// ejs 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '.')); // .은 경로


// 엔드포인트
app.get('/qrcode', async (req, res) => {
    let qrCode = await QRCode.toDataURL('http://www.naver.com');
    res.send(`<img src="${qrCode}" />`);

});

cron.schedule("0 9 * * 1-5", () => {
    console.log("반복~~~~~~~~");
    console.log(new Date().toLocaleTimeString());
});

// app.get('/excel', async (req, res) => {
//     const workbook = new excelJs.Workbook();

//     const sheet = workbook.addWorksheet("회원관리");
//     // sheet.getCell("A1").value = "아이디";
//     // sheet.getCell("B1").value = "이름";
//     // sheet.getCell("C1").value = "나이";

//     // sheet.getCell("A2").value = "test123";
//     // sheet.getCell("B2").value = "홍길동";
//     // sheet.getCell("C2").value = "21";

//     sheet.addRow(["아이디", "이름", "나이"]);
//     sheet.addRow(["hong", "홍길동", 30]);
//     sheet.addRow(["kim", "김철수", 25]);
    
//     let users = [
//         ["park", "박영희", 20],
//         ["lee", "이수근", 35],
//     ];

//     sheet.addRows(users);

//     await workbook.xlsx.writeFile("test.xslx");
//     res.send("hello");
// });




let connection;


async function startServer() {
    // 서버 시작

    await db.init();
    connection = await db.getConnection();

    studentRouter.setConnection(connection);
    professorRouter.setConnection(connection);
    userRouter.setConnection(connection);
    excelRouter.setConnection(connection);

    app.use("/student", studentRouter);
    app.use("/professor", professorRouter);
    app.use("/user", userRouter);
    app.use("/excel", excelRouter);

    app.listen(3000, () => {
        console.log('Server is running on port 3000');
    });
}


startServer();