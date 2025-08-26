// import React, { useState } from "react";
// import { DataGrid } from "react-data-grid";
// import "react-data-grid/lib/styles.css"; // ✅ Make sure this is imported

// const columns = [
//   { key: "id", name: "ID", editable: false, width: 50 },
//   { key: "name", name: "Name", editable: true },
//   { key: "age", name: "Age", editable: true }
// ];

// const defaultRows = [
//   { id: 1, name: "John Doe", age: 25 },
//   { id: 2, name: "Jane Smith", age: 30 },
//   { id: 3, name: "Johan", age: "44" },
//   { id: 4, name: "Jan", age: "55" }
// ];

// export default function Spreadsheet() {
//   const [rows, setRows] = useState(defaultRows);

//   return (
//     <div style={styles.gridContainer}>
//       <DataGrid
//         columns={columns}
//         rows={rows}
//         onRowsChange={setRows}
//         rowKeyGetter={(row) => row.id} // ✅ Important!
//         className="rdg-light"
//       />
//     </div>
//   );
// }

// const styles = {
//   gridContainer: {
//     height: "300px",
//     margin: "auto",
//     maxWidth: "600px",
//     backgroundColor: "#fff",
//     border: "1px solid #ccc",
//     borderRadius: "8px",
//     boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
//     padding: "10px"
//   }
// };


// import React, { useState } from "react";
// import { DataGrid } from "react-data-grid";
// import "react-data-grid/lib/styles.css";

// const columns = [
//   { key: "id", name: "ID", editable: false },
//   { key: "name", name: "Name", editable: true },
//   { key: "age", name: "Age", editable: true }
// ];

// const initialRows = [
//   { id: 0, name: "John", age: 28 },
//   { id: 1, name: "Jane", age: 35 }
// ];

// export default function MyGrid() {
//   const [rows, setRows] = useState(initialRows);

//   return (
//     <DataGrid
//     columns={columns}
//       rows={rows}
//       onRowsChange={setRows}
//       rowKeyGetter={(row) => row.id}
//     />
//   );
// }



import { DataGrid, GridColDef, GridRowsProp } from '@mui/x-data-grid';
import {
  randomCreatedDate,
  randomTraderName,
  randomUpdatedDate,
} from '@mui/x-data-grid-generator';

export default function BasicEditingGrid() {
  return (
    <div style={{ height: 300, width: '100%' }}>
      <DataGrid rows={rows} columns={columns} />
    </div>
  );
}

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Name', width: 180, editable: true },
  {
    field: 'age',
    headerName: 'Age',
    type: 'number',
    editable: true,
    align: 'left',
    headerAlign: 'left',
  },
  {
    field: 'dateCreated',
    headerName: 'Date Created',
    type: 'date',
    width: 180,
    editable: true,
  },
  {
    field: 'lastLogin',
    headerName: 'Last Login',
    type: 'dateTime',
    width: 220,
    editable: true,
  },
];

const rows: GridRowsProp = [
  {
    id: 1,
    name: randomTraderName(),
    age: 25,
    dateCreated: randomCreatedDate(),
    lastLogin: randomUpdatedDate(),
  },
  {
    id: 2,
    name: randomTraderName(),
    age: 36,
    dateCreated: randomCreatedDate(),
    lastLogin: randomUpdatedDate(),
  },
  {
    id: 3,
    name: randomTraderName(),
    age: 19,
    dateCreated: randomCreatedDate(),
    lastLogin: randomUpdatedDate(),
  },
  {
    id: 4,
    name: randomTraderName(),
    age: 28,
    dateCreated: randomCreatedDate(),
    lastLogin: randomUpdatedDate(),
  },
  {
    id: 5,
    name: randomTraderName(),
    age: 23,
    dateCreated: randomCreatedDate(),
    lastLogin: randomUpdatedDate(),
  },
];

