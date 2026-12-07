package com.smartrail.gui;

import com.smartrail.dao.UserDAO;
import com.smartrail.util.EmailService;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.geom.RoundRectangle2D;

public class VerifyEmailGUI extends JFrame {

    // ── Colour palette (same as LoginGUI / RegisterGUI) ──────────
    private static final Color PRIMARY       = new Color(72, 52, 120);
    private static final Color PRIMARY_DARK  = new Color(50, 35, 90);
    private static final Color ACCENT        = new Color(155, 89, 182);
    private static final Color WHITE          = Color.WHITE;
    private static final Color TEXT_GREY     = new Color(100, 100, 100);
    private static final Color ERROR_RED     = new Color(200, 50, 50);
    private static final Color SUCCESS_GREEN = new Color(40, 160, 80);
    private static final Color BG_LIGHT      = new Color(245, 240, 255);

    private static final int RESEND_SECONDS = 60;

    private final String email;
    private final String name;
    private final UserDAO userDAO = new UserDAO();

    private JTextField codeField;
    private JLabel statusLabel;
    private JButton resendBtn;
    private javax.swing.Timer cooldownTimer;
    private int secondsLeft = RESEND_SECONDS;

    public VerifyEmailGUI(String email, String name) {
        this.email = email;
        this.name = name;

        setTitle("RailMatrix — Verify Email");
        setSize(480, 500);
        setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
        setLocationRelativeTo(null);
        setResizable(false);

        // ── Root gradient background ─────────────────────────────
        JPanel root = new JPanel() {
            @Override protected void paintComponent(Graphics g) {
                super.paintComponent(g);
                Graphics2D g2 = (Graphics2D) g;
                g2.setPaint(new GradientPaint(0, 0, BG_LIGHT, 0, getHeight(), new Color(225, 210, 255)));
                g2.fillRect(0, 0, getWidth(), getHeight());
            }
        };
        root.setLayout(new GridBagLayout());
        setContentPane(root);

        // ── Card ─────────────────────────────────────────────────
        JPanel card = new JPanel() {
            @Override protected void paintComponent(Graphics g) {
                Graphics2D g2 = (Graphics2D) g.create();
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                g2.setColor(WHITE);
                g2.fill(new RoundRectangle2D.Double(0, 0, getWidth(), getHeight(), 25, 25));
                g2.setColor(new Color(180, 160, 210, 80));
                g2.draw(new RoundRectangle2D.Double(1, 1, getWidth() - 2, getHeight() - 2, 25, 25));
                g2.dispose();
            }
        };
        card.setOpaque(false);
        card.setLayout(new GridBagLayout());
        card.setPreferredSize(new Dimension(400, 420));

        GridBagConstraints gc = new GridBagConstraints();
        gc.fill = GridBagConstraints.HORIZONTAL;
        gc.gridx = 0;
        gc.gridwidth = 1;

        JLabel logo = new JLabel("🚆 RailMatrix", SwingConstants.CENTER);
        logo.setFont(new Font("Helvetica Neue", Font.BOLD, 18));
        logo.setForeground(PRIMARY);
        gc.gridy = 0;
        gc.insets = new Insets(28, 24, 0, 24);
        card.add(logo, gc);

        JLabel title = new JLabel("Verify Your Email", SwingConstants.CENTER);
        title.setFont(new Font("Helvetica Neue", Font.BOLD, 22));
        title.setForeground(PRIMARY_DARK);
        gc.gridy = 1;
        gc.insets = new Insets(4, 24, 2, 24);
        card.add(title, gc);

        JLabel sub = new JLabel("<html><div style='text-align:center'>We sent a 6-digit code to<br><b>"
                + escapeHtml(email) + "</b></div></html>", SwingConstants.CENTER);
        sub.setFont(new Font("Helvetica Neue", Font.PLAIN, 12));
        sub.setForeground(TEXT_GREY);
        gc.gridy = 2;
        gc.insets = new Insets(0, 24, 18, 24);
        card.add(sub, gc);

        // Code field
        codeField = new JTextField(6);
        codeField.setHorizontalAlignment(JTextField.CENTER);
        codeField.setFont(new Font("Helvetica Neue", Font.BOLD, 26));
        codeField.setForeground(PRIMARY_DARK);
        codeField.setBackground(WHITE);
        codeField.setBorder(BorderFactory.createCompoundBorder(
                new RegisterGUI.RoundedBorder(15, new Color(200, 180, 220)),
                BorderFactory.createEmptyBorder(8, 12, 8, 12)));
        codeField.setPreferredSize(new Dimension(340, 56));
        codeField.addActionListener(e -> handleVerify());
        gc.gridy = 3;
        gc.insets = new Insets(6, 24, 2, 24);
        card.add(codeField, gc);

        statusLabel = new JLabel(" ", SwingConstants.CENTER);
        statusLabel.setFont(new Font("Helvetica Neue", Font.PLAIN, 12));
        gc.gridy = 4;
        gc.insets = new Insets(8, 24, 0, 24);
        card.add(statusLabel, gc);

        JButton verifyBtn = styledButton("Verify", PRIMARY, WHITE);
        verifyBtn.addActionListener(e -> handleVerify());
        gc.gridy = 5;
        gc.insets = new Insets(14, 24, 8, 24);
        card.add(verifyBtn, gc);

        resendBtn = styledButton("Resend code", new Color(240, 235, 255), PRIMARY);
        resendBtn.addActionListener(e -> handleResend());
        gc.gridy = 6;
        gc.insets = new Insets(0, 24, 8, 24);
        card.add(resendBtn, gc);

        JButton backBtn = linkButton("← Back to Login");
        backBtn.addActionListener(e -> {
            dispose();
            new LoginGUI();
        });
        gc.gridy = 7;
        gc.insets = new Insets(0, 24, 20, 24);
        card.add(backBtn, gc);

        root.add(card);
        startCooldown();
        setVisible(true);
    }

    // ────────────────────────────────────────────────────────────
    // VERIFY
    // ────────────────────────────────────────────────────────────
    private void handleVerify() {
        String code = codeField.getText().trim();
        if (!code.matches("\\d{6}")) {
            setStatus("Enter the 6-digit code from your email.", ERROR_RED);
            return;
        }

        int result = userDAO.verifyCode(email, code);
        switch (result) {
            case 0 -> {
                setStatus("Email verified! Redirecting to login...", SUCCESS_GREEN);
                javax.swing.Timer t = new javax.swing.Timer(1200, e -> {
                    dispose();
                    new LoginGUI();
                });
                t.setRepeats(false);
                t.start();
            }
            case 1 -> setStatus("Incorrect code. Please try again.", ERROR_RED);
            case 2 -> setStatus("This code has expired. Request a new one.", ERROR_RED);
            case 3 -> setStatus("Too many wrong attempts. Request a new code.", ERROR_RED);
            default -> setStatus("Could not verify right now. Please try again.", ERROR_RED);
        }
    }

    // ────────────────────────────────────────────────────────────
    // RESEND
    // ────────────────────────────────────────────────────────────
    private void handleResend() {
        resendBtn.setEnabled(false);
        setStatus("Sending a new code...", TEXT_GREY);

        new Thread(() -> {
            String code = userDAO.createVerificationCode(email);
            boolean sent = code != null && EmailService.sendVerificationCode(email, name, code);

            SwingUtilities.invokeLater(() -> {
                if (code == null) {
                    setStatus("Please wait a minute before requesting another code.", ERROR_RED);
                } else if (!sent) {
                    setStatus("Could not send the email. Try again later.", ERROR_RED);
                } else {
                    setStatus("A new code has been sent.", SUCCESS_GREEN);
                }
                startCooldown();
            });
        }).start();
    }

    private void startCooldown() {
        if (cooldownTimer != null) cooldownTimer.stop();
        secondsLeft = RESEND_SECONDS;
        resendBtn.setEnabled(false);
        resendBtn.setText("Resend code (" + secondsLeft + "s)");

        cooldownTimer = new javax.swing.Timer(1000, e -> {
            secondsLeft--;
            if (secondsLeft <= 0) {
                cooldownTimer.stop();
                resendBtn.setText("Resend code");
                resendBtn.setEnabled(true);
            } else {
                resendBtn.setText("Resend code (" + secondsLeft + "s)");
            }
        });
        cooldownTimer.start();
    }

    @Override
    public void dispose() {
        if (cooldownTimer != null) cooldownTimer.stop();
        super.dispose();
    }

    // ────────────────────────────────────────────────────────────
    // HELPERS
    // ────────────────────────────────────────────────────────────
    private void setStatus(String msg, Color color) {
        statusLabel.setText(msg);
        statusLabel.setForeground(color);
    }

    private static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private JButton styledButton(String text, Color bg, Color fg) {
        JButton btn = new JButton(text) {
            @Override protected void paintComponent(Graphics g) {
                Graphics2D g2 = (Graphics2D) g.create();
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                Color fill = !isEnabled() ? new Color(225, 220, 235)
                        : getModel().isRollover() ? PRIMARY_DARK : bg;
                Color textColor = !isEnabled() ? new Color(150, 140, 170)
                        : getModel().isRollover() ? WHITE : fg;
                g2.setColor(fill);
                g2.fill(new RoundRectangle2D.Double(0, 0, getWidth(), getHeight(), 20, 20));
                g2.setColor(textColor);
                g2.setFont(getFont());
                FontMetrics fm = g2.getFontMetrics();
                g2.drawString(getText(), (getWidth() - fm.stringWidth(getText())) / 2,
                        (getHeight() + fm.getAscent() - fm.getDescent()) / 2);
                g2.dispose();
            }
        };
        btn.setFont(new Font("Helvetica Neue", Font.BOLD, 14));
        btn.setPreferredSize(new Dimension(340, 42));
        btn.setContentAreaFilled(false);
        btn.setBorderPainted(false);
        btn.setFocusPainted(false);
        btn.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        return btn;
    }

    private JButton linkButton(String text) {
        JButton btn = new JButton(text);
        btn.setFont(new Font("Helvetica Neue", Font.BOLD, 12));
        btn.setForeground(ACCENT);
        btn.setBorderPainted(false);
        btn.setContentAreaFilled(false);
        btn.setFocusPainted(false);
        btn.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        btn.addMouseListener(new MouseAdapter() {
            public void mouseEntered(MouseEvent e) { btn.setForeground(PRIMARY); }
            public void mouseExited(MouseEvent e)  { btn.setForeground(ACCENT);  }
        });
        return btn;
    }
}
