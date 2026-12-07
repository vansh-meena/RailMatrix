package com.smartrail.util;

import java.io.FileInputStream;
import java.util.Properties;

public class AppConfig {
    private static final Properties P = new Properties();
    static {
        try (FileInputStream in = new FileInputStream("db.properties")) {
            P.load(in);
        } catch (Exception e) {
            System.err.println("Could not read db.properties: " + e.getMessage());
        }
    }
    public static String get(String key) { return P.getProperty(key); }
}