const express = require('express');
const cors = require('cors');
const path = require('path');
// const oracledb = require('oracledb');
const db = require("./db");

const app = express();
app.use(cors());

app.use(express.json())

// ejs 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '.')); // .은 경로


let connection;


// ====================== STUDENT ================================= //

app.get('/student', async (req, res) => {
  const { keyword, sCategory } = req.query;
  try {
    let query = `SELECT * FROM STUDENT`;
    
    if(sCategory && keyword && sCategory == "name"){
      query += ` WHERE STU_NAME LIKE '%${keyword}%'`
    }else if(sCategory && keyword && sCategory == "stuNo"){
      query += ` WHERE STU_NO = '${keyword}'`;
    }else if(keyword && !sCategory){
      query += ` WHERE STU_NAME LIKE '%${keyword}%' or STU_NO = '${keyword}'`
    }
    console.log(query);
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
    res.json({
        result : "success",
        list : rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});



app.get('/student/:stuNo', async (req, res) => {
  const { stuNo } = req.params;
  try {
    let query = `SELECT STU_NO AS "stuNo", STU_NAME AS "stuName", STU_DEPT as "stuDept", STU_GRADE as "stuGrade"
             FROM STUDENT WHERE STU_NO = '${stuNo}'`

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
    res.json({
      result:"success",
      info: rows[0]
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});


app.delete('/student/:stuNo', async (req, res) => {
  const { stuNo } = req.params;

  try {
    await connection.execute(
      `DELETE FROM STUDENT WHERE STU_NO = :stuNno`,
      [stuNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});





app.post('/student', async (req, res) => {
  const { stuNo, stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `INSERT INTO STUDENT(STU_NO, STU_NAME, STU_DEPT, STU_GRADE) 
          VALUES(:stuNo, :stuName, :stuDept, :stuGrade)`,
      [stuNo, stuName, stuDept, stuGrade],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});





app.put('/student/:stuNo', async (req, res) => {
  const {stuNo} = req.params;
  const { stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `UPDATE STUDENT SET STU_NAME = :stuName, STU_DEPT = :stuDept, STU_GRADE = :stu_grade WHERE STU_NO = :stuNo`,
      [stuName, stuDept, stuGrade, stuNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});


// ====================== STUDENT ================================= //



// ====================== PROFESSOR ================================= //

app.get('/professor', async (req, res) => {
  const { } = req.query;
  try {
    const result = await connection.execute(`SELECT  P.PROFNO as "profNo", P.NAME as "profName", P.POSITION as "position", D.DNAME as "dname", D.DEPTNO as "deptNo" FROM  PROFESSOR P JOIN DEPARTMENT D ON P.DEPTNO = D.DEPTNO`);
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
    res.json({
        result : "success",
        list : rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});


app.get('/professor/:profNo', async (req, res) => {
  const { profNo } = req.params;
  try {
    let query = `SELECT
                  PROFNO as "profNo", NAME as "profName", POSITION as "position", DEPTNO as "deptNo" 
                 FROM PROFESSOR WHERE PROFNO = '${profNo}'`
    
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
    res.json({
      result:"success",
      info: rows[0]
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});


app.delete('/professor/:profNo', async (req, res) => {
  const { profNo } = req.params;

  try {
    await connection.execute(
      `DELETE FROM PROFESSOR WHERE PROFNO = :profNo`,
      [profNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});


app.post('/professor', async (req, res) => {
  const { profNo, profName, profDept, position } = req.body;

  try {
    await connection.execute(
      `INSERT INTO PROFESSOR(PROFNO, NAME, DEPTNO, POSITION) 
          VALUES(:profNo, :profName, :profDept, :position)`,
      [profNo, profName, profDept, position],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});


app.put('/professor/:profNo', async (req, res) => {
  const {profNo} = req.params;
  const { profName, deptNo, position } = req.body;

  console.log("=================");
  console.log(profName, deptNo, position, profNo);
  try {
    await connection.execute(
      `UPDATE PROFESSOR SET NAME = :profName, DEPTNO = :deptNo, POSITION = :position WHERE PROFNO = :profNo`,
      [profName, deptNo, position, profNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

// ====================== PROFESSOR ================================= //

async function startServer(){
    // 서버 시작

    await db.init();
    connection = await db.getConnection();

    app.listen(3000, () => {
        console.log('Server is running on port 3000');
    });
}


startServer();