const express = require('express');
const router = express.Router();


let connection;
router.setConnection = (conn) => {
    connection = conn;
};


router.get('/', async (req, res) => {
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


router.get('/:profNo', async (req, res) => {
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


router.delete('/:profNo', async (req, res) => {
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


router.post('/', async (req, res) => {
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


router.put('/:profNo', async (req, res) => {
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

module.exports = router;