const express = require('express');
const bcrypt = require("bcrypt")
const multer = require('multer');
const limiter = require("../middleware/rate-limit");
const router = express.Router();


const saltRounds = 10;

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });


let connection;
router.setConnection = (conn) => {
  connection = conn;
};

router.post('/upload', upload.single('file'), async (req, res) => {
    let {} = req.body;
    // const filename = req.file.filename; 
    // const destination = req.file.destination; 
    try{
        res.json({
            message : "업로드 완료",
            // result : result
        });
    } catch(err){
        console.log("에러 발생!");
        res.status(500).send("Server Error");
    }
});

router.get(`/check-duplication-id`, async (req, res) => {
  const { userId } = req.query;
  try {
    const query = `SELECT * FROM TBL_USER WHERE USERID = '${userId}'`;
    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name)
    const rows = result.rows.map(row => {
      const obj = {};
      columnNames.forEach((columnName, idx) => {
        obj[columnName] = row[idx]
      });
      return obj;
    })

    res.json({
      duplicated: rows.length > 0,
    });


  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});


router.post('/login', limiter(5, 60 * 1000), async (req, res) => {

  const { userId, userPwd } = req.body;
  try {
    let query = `SELECT * FROM TBL_USER WHERE USERID = '${userId}'`;
    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);
    // 쿼리 결과를 JSON 형태로 변환
    const rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });


    let message = "";
    let loginResult = false;
    if (rows.length == 1) {
      let match = await bcrypt.compare(userPwd, rows[0].PWD);

      if (match) {
        loginResult = true;
        message = rows[0].NAME + "님 환영합니다";
      } else {
        loginResult = false;
        message = "비밀번호가 일치하지 않습니다.";
      }
    } else if (rows.length == 0) {
      message = "존재하지 않는 아이디입니다.";
      loginResult = false;
    }


    res.json({
      result: loginResult,
      list: rows,
      message: message
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});



router.post('/join', async (req, res) => {
  const { userId, userPwd, userName, gender } = req.body;

  const hashedPwd = await bcrypt.hash(userPwd, saltRounds);

  try {
    await connection.execute(
      `INSERT INTO TBL_USER(USERID, PWD, NAME, GENDER, STATUS) 
          VALUES(:userId, :hashedPwd, :userName, :gender, 'C')`,
      [userId, hashedPwd, userName, gender],
      { autoCommit: true }
    );
    res.json({
      result: "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});




module.exports = router;