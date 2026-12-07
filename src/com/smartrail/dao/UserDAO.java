package com.smartrail.dao;

import com.smartrail.model.User;
import com.smartrail.util.DBConnection;

import java.security.SecureRandom;
import java.security.MessageDigest;
import java.sql.*;

public class UserDAO {

    //VERIFYING USER
    private static final SecureRandom RNG = new SecureRandom();

    public boolean isVerified(String email) {
        String sql = "SELECT is_verified FROM users WHERE email = ?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            ResultSet rs = ps.executeQuery();
            return rs.next() && rs.getBoolean("is_verified");
        } catch (Exception e) { e.printStackTrace(); }
        return false;
    }

    // Lets someone retry registering an email that was never verified
    public boolean resetUnverified(User user) {
        String sql = "UPDATE users SET name = ?, password = ? WHERE email = ? AND is_verified = FALSE";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, user.getName());
            ps.setString(2, hashPassword(user.getPassword()));
            ps.setString(3, user.getEmail());
            return ps.executeUpdate() > 0;
        } catch (Exception e) { e.printStackTrace(); }
        return false;
    }

    // Returns the plain code to email, or null if not allowed
// (unknown or already verified email, or asked again within 60 seconds)
    public String createVerificationCode(String email) {
        String code = String.format("%06d", RNG.nextInt(1_000_000));
        String sql = "UPDATE users SET verification_code_hash = ?, "
                + "code_expires_at = NOW() + INTERVAL '10 minutes', code_sent_at = NOW(), verify_attempts = 0 "
                + "WHERE email = ? AND is_verified = FALSE "
                + "AND (code_sent_at IS NULL OR code_sent_at < NOW() - INTERVAL '60 seconds')";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, hashPassword(code + ":" + email));
            ps.setString(2, email);
            return ps.executeUpdate() > 0 ? code : null;
        } catch (Exception e) { e.printStackTrace(); }
        return null;
    }

    // 0 = verified, 1 = wrong code, 2 = expired, 3 = too many attempts, 4 = error / nothing to verify
    public int verifyCode(String email, String code) {
        String select = "SELECT verification_code_hash, (code_expires_at > NOW()) AS still_valid, verify_attempts "
                + "FROM users WHERE email = ? AND is_verified = FALSE";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(select)) {
            ps.setString(1, email);
            ResultSet rs = ps.executeQuery();
            if (!rs.next()) return 4;

            String stored = rs.getString("verification_code_hash");
            boolean valid = rs.getBoolean("still_valid");
            int attempts = rs.getInt("verify_attempts");
            if (stored == null) return 4;
            if (attempts >= 5) return 3;
            if (!valid) return 2;

            boolean match = MessageDigest.isEqual(
                    stored.getBytes("UTF-8"),
                    hashPassword(code + ":" + email).getBytes("UTF-8"));

            String update = match
                    ? "UPDATE users SET is_verified = TRUE, verification_code_hash = NULL, code_expires_at = NULL, verify_attempts = 0 WHERE email = ?"
                    : "UPDATE users SET verify_attempts = verify_attempts + 1 WHERE email = ?";
            try (PreparedStatement up = con.prepareStatement(update)) {
                up.setString(1, email);
                up.executeUpdate();
            }
            return match ? 0 : 1;
        } catch (Exception e) { e.printStackTrace(); }
        return 4;
    }

    // REGISTER USER
    public boolean register(User user) {
        String query = "INSERT INTO users(name, email, password) VALUES (?, ?, ?)";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setString(1, user.getName());
            ps.setString(2, user.getEmail());
            ps.setString(3, hashPassword(user.getPassword()));

            int rows = ps.executeUpdate();
            return rows > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }

        return false;
    }

    // LOGIN USER
    public User login(String email, String password) {
        String query = "SELECT * FROM users WHERE email = ? AND password = ?";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setString(1, email);
            ps.setString(2, hashPassword(password));

            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                User user = new User();

                user.setUserId(rs.getInt("user_id"));
                user.setName(rs.getString("name"));
                user.setEmail(rs.getString("email"));

                return user;
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return null;
    }

    //CHECKING USER EXIST OR NOT
    public boolean isUserExists(String email) {
        String query = "SELECT * FROM users WHERE email = ?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {
            ps.setString(1, email);
            ResultSet rs = ps.executeQuery();
            return rs.next();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(password.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            e.printStackTrace();
            return password; // fallback
        }
    }
}
