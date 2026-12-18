const express = require('express');
const { autoCommit } = require('oracledb');
const router = express.Router();

let connection;
router.setConnection = (conn) => {
  connection = conn;
};


router.get('/', async (req, res) => {
  const { keyword, sCategory } = req.query;
  try {
    let query = `SELECT * FROM STUDENT`;

    if (sCategory && keyword && sCategory == "name") {
      query += ` WHERE STU_NAME LIKE '%${keyword}%'`
    } else if (sCategory && keyword && sCategory == "stuNo") {
      query += ` WHERE STU_NO = '${keyword}'`;
    } else if (keyword && !sCategory) {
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
      result: "success",
      list: rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});



router.get('/:stuNo', async (req, res) => {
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
      result: "success",
      info: rows[0]
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});


router.delete(`/students`, async (req, res) => {
  const { chk:chkList } = req.body;
  console.log('여기');
  if(chkList.length == 0){
    res.json({
      result:"fail",
      message:"no-rows-affected"
    });
  }

  try{
    const chkListInOneLine = chkList.map(chk => `'${chk}'`).join(",");
    console.log(chkList);


    const query = `DELETE FROM STUDENT WHERE STU_NO IN (${chkListInOneLine})`;
    console.log(query);
    await connection.execute(query);
    console.log("삭제 완료");

    res.json({
      result:"success"
      
    });

  }catch(err){
    console.log(err);
    res.sendStatus(500);
  }

});

router.delete('/:stuNo', async (req, res) => {
  const { stuNo } = req.params;

  try {
    await connection.execute(
      `DELETE FROM STUDENT WHERE STU_NO = :stuNno`,
      [stuNo],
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





router.post('/', async (req, res) => {
  const { stuNo, stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `INSERT INTO STUDENT(STU_NO, STU_NAME, STU_DEPT, STU_GRADE) 
          VALUES(:stuNo, :stuName, :stuDept, :stuGrade)`,
      [stuNo, stuName, stuDept, stuGrade],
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




router.put('/:stuNo', async (req, res) => {
  const { stuNo } = req.params;
  const { stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `UPDATE STUDENT SET STU_NAME = :stuName, STU_DEPT = :stuDept, STU_GRADE = :stu_grade WHERE STU_NO = :stuNo`,
      [stuName, stuDept, stuGrade, stuNo],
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