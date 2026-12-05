package com.smartrail.util;

import java.sql.Statement;
import java.io.FileInputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.util.Properties;

public class DBConnection {

    private static final String URL =
            "jdbc:postgresql://aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require";
    private static final String USER = "postgres.umvhqddqvgdagdtbumcb";

    public static Connection getConnection() throws Exception {
        Properties p = new Properties();
        try (FileInputStream in = new FileInputStream("db.properties")) {
            p.load(in);
        }
        String pass = p.getProperty("db.password");
        if (pass == null || pass.isEmpty()) {
            throw new IllegalStateException("db.password missing in db.properties");
        }
        Class.forName("org.postgresql.Driver");

        Connection con = DriverManager.getConnection(URL, USER, pass);
        try (Statement st = con.createStatement()) {
            st.execute("SET TIME ZONE 'Asia/Kolkata'");
        }
        return con;
    }
}