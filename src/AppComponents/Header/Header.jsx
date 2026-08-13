import React from "react";
import DateFilter from "../DashBoardComponent/DateFilter";

import {
    Grid, Box, Typography, CircularProgress, Card, CardContent,
    useTheme, useMediaQuery, IconButton, Paper, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Tooltip, Fade, Collapse
} from '@mui/material';
import DropDownFilter from "../FilterDropdown";


const Header = (props) => {
    return (
        

        <div style={{
            display: "flex",
            // justifyContent: "space-between",
            alignItems: "center",
            padding: "1rem",
            backgroundColor: "#f3f4f7",
            color: "#fff",
            borderRadius: 10,
            marginLeft:50
        }}>

            <div style={{
                display: "flex",
                alignItems: "center"
            }}>
                <img src="https://st2.depositphotos.com/1065578/7533/i/450/depositphotos_75333451-stock-photo-abstract-geometric-company-logo.jpg" alt=""
                    style={{ width: 40, height: 40, borderRadius: 20, marginRight: 10 }} />
                <div style={{ backgroundColor: "#1976d2", color: "white", padding: "5px 30px", fontSize: 18, borderRadius: 20 }}>
                    <span >SureCheck</span>
                </div>
            </div>

            <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexGrow: 1
            }}>
                <span style={{ color: "black", marginRight: 10 }}>Filter Data</span>
                <Box sx={{
                    display: 'flex', flexDirection: 'column', justifyContent: "center",
                    alignSelf: "center"
                }}>
                    <DateFilter onApply={props?.handleDateApply} />
                </Box>
            </div>

        </div>
    );
};


export default Header;