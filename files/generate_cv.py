#!/usr/bin/env python3
"""
Generate Matt Hodges' CV as an A4 PDF using ReportLab.

Public text matches cv.html. The PDF omits phone, street address,
internal IDs, and colleague names.
"""

import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, HRFlowable, KeepTogether
from reportlab.lib.styles import ParagraphStyle

COLOR_PRIMARY = colors.HexColor("#1a1a2e")
COLOR_ACCENT = colors.HexColor("#3b82f6")
COLOR_MUTED = colors.HexColor("#555555")
COLOR_LINE = colors.HexColor("#d0d0d0")


def build_pdf(output_path: str) -> None:
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=62.69,
        rightMargin=62.69,
        topMargin=44,
        bottomMargin=44,
        title="Matt Hodges - CV",
        author="Matt Hodges",
        subject="CV - Linux Systems Administrator",
    )

    styles = {
        "Name": ParagraphStyle(
            "Name",
            fontName="Helvetica-Bold",
            fontSize=22,
            leading=26,
            textColor=COLOR_PRIMARY,
            spaceAfter=2,
        ),
        "Headline": ParagraphStyle(
            "Headline",
            fontName="Helvetica",
            fontSize=10,
            leading=13,
            textColor=COLOR_ACCENT,
            spaceAfter=4,
        ),
        "Contact": ParagraphStyle(
            "Contact",
            fontName="Helvetica",
            fontSize=8.5,
            leading=12,
            textColor=COLOR_MUTED,
        ),
        "SectionHeader": ParagraphStyle(
            "SectionHeader",
            fontName="Helvetica-Bold",
            fontSize=10.5,
            leading=13.5,
            textColor=COLOR_ACCENT,
            spaceBefore=7,
            spaceAfter=4,
        ),
        "Body": ParagraphStyle(
            "Body",
            fontName="Helvetica",
            fontSize=9,
            leading=12.5,
            textColor=COLOR_PRIMARY,
            spaceAfter=3,
        ),
        "JobTitle": ParagraphStyle(
            "JobTitle",
            fontName="Helvetica-Bold",
            fontSize=10,
            leading=13,
            textColor=COLOR_PRIMARY,
            spaceBefore=5,
            spaceAfter=1,
        ),
        "JobMeta": ParagraphStyle(
            "JobMeta",
            fontName="Helvetica-Oblique",
            fontSize=8.5,
            leading=11.5,
            textColor=COLOR_MUTED,
            spaceAfter=3,
        ),
        "Bullet": ParagraphStyle(
            "Bullet",
            fontName="Helvetica",
            fontSize=9,
            leading=12.2,
            textColor=COLOR_PRIMARY,
            leftIndent=12,
            firstLineIndent=-12,
            spaceAfter=2,
        ),
        "SkillCategory": ParagraphStyle(
            "SkillCategory",
            fontName="Helvetica-Bold",
            fontSize=8.5,
            leading=11.5,
            textColor=COLOR_PRIMARY,
        ),
        "SkillList": ParagraphStyle(
            "SkillList",
            fontName="Helvetica",
            fontSize=8.5,
            leading=11.5,
            textColor=COLOR_PRIMARY,
        ),
    }

    story = []

    def hr():
        return HRFlowable(width="100%", thickness=0.5, color=COLOR_LINE, spaceBefore=5, spaceAfter=5)

    def add_role(title: str, meta: str, bullets: list[str]) -> None:
        block = [
            Paragraph(title, styles["JobTitle"]),
            Paragraph(meta, styles["JobMeta"]),
        ]
        for bullet in bullets:
            block.append(Paragraph(f"• {bullet}", styles["Bullet"]))
        story.append(KeepTogether(block))

    story.append(Paragraph("Matt Hodges", styles["Name"]))
    story.append(Paragraph("Linux Systems Administrator  •  Hosting and L3 support", styles["Headline"]))
    contact = (
        "Manchester, UK &nbsp;•&nbsp; "
        '<font color="#3b82f6"><a href="mailto:contact@matthodges.uk">contact@matthodges.uk</a></font> &nbsp;•&nbsp; '
        '<font color="#3b82f6"><a href="https://matthodges.uk">matthodges.uk</a></font><br/>'
        '<font color="#3b82f6"><a href="https://github.com/Nextera-Matt">github.com/Nextera-Matt</a></font> &nbsp;•&nbsp; '
        '<font color="#3b82f6"><a href="https://www.linkedin.com/in/matt-hodges-7b0642192/">linkedin.com/in/matt-hodges-7b0642192</a></font>'
    )
    story.append(Paragraph(contact, styles["Contact"]))
    story.append(hr())

    story.append(Paragraph("PROFESSIONAL SUMMARY", styles["SectionHeader"]))
    story.append(Paragraph(
        "Linux systems administrator. Six years at THG Ingenuity, from Infrastructure Technician "
        "Apprentice to Hosting Support Engineer, then Cloud &amp; Infrastructure Engineer. L3 support "
        "across bare metal, VPS, and cloud, and escalation for critical incidents and VIP clients.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Systems Administrator at Fixter since August 2026, in Engineering. The work covers "
        "the Jamf Mac fleet across the UK, France, India, South Africa, Morocco, and "
        "Romania; identity and access for Google Workspace, GitHub, 1Password, and AWS; the IT service "
        "desk built in this role (Slack /itsd into Jira Service Management); and the company's GDPR requests. AWS "
        "access and IAM are defined in Git and Terraform and applied through CI/CD. AWS coverage "
        "also includes Config, GuardDuty, VPC flow logs, security groups, Security Hub, and database backups.",
        styles["Body"],
    ))
    story.append(hr())

    story.append(Paragraph("TECHNICAL SKILLS", styles["SectionHeader"]))
    skills_data = [
        [
            Paragraph("Linux / Hosting", styles["SkillCategory"]),
            Paragraph("Linux, cPanel/WHM, hosting support", styles["SkillList"]),
        ],
        [
            Paragraph("Networking", styles["SkillCategory"]),
            Paragraph("Networking, DNS, SSL/TLS", styles["SkillList"]),
        ],
        [
            Paragraph("Infrastructure", styles["SkillCategory"]),
            Paragraph("Git, Terraform, CI/CD, AWS", styles["SkillList"]),
        ],
        [
            Paragraph("Automation", styles["SkillCategory"]),
            Paragraph("Bash, Python, Ansible, Zabbix", styles["SkillList"]),
        ],
        [
            Paragraph("Systems admin", styles["SkillCategory"]),
            Paragraph("Jamf, Apple Business Manager, Google Workspace, Jira Service Management", styles["SkillList"]),
        ],
    ]
    table = Table(skills_data, colWidths=[106, 363.89])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5),
        ("TOPPADDING", (0, 0), (-1, -1), 1.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
    ]))
    story.append(table)
    story.append(hr())

    story.append(Paragraph("PROFESSIONAL EXPERIENCE", styles["SectionHeader"]))

    add_role(
        "Systems Administrator",
        "Fixter &nbsp;•&nbsp; August 2026 – Present",
        [
            "Run joiners and leavers, and purchase laptops and peripherals, for staff in the UK, France, India, South Africa, Morocco, and Romania.",
            "Manage a Jamf Mac fleet of roughly 60–80 devices in Apple Business Manager, reconciled against the asset register.",
            "Built the IT service desk. Slack /itsd opens a Jira Service Management ticket, in place of new GLPI tickets, for joiners, leavers, access, equipment, and GDPR.",
            "Enforced 2FA, retired the shared 1Password vault, and required 2FA for Google Workspace and GitHub. AWS access is granted through Google groups.",
            "Define AWS access and IAM in Git and Terraform, and apply those changes through CI/CD: user groups, deploy permissions, and on-call permissions.",
            "Run AWS security tooling: Config, GuardDuty, VPC flow logs, security groups, Security Hub, and database backups.",
            "Handle the company's GDPR requests, including what a white-label brand receives before it goes to the DPO.",
            "Run a Notion sysadmin hub, a Slack alarms channel, scripted Jamf reconciliation, and certificate-expiry alerts.",
        ],
    )

    add_role(
        "Cloud &amp; Infrastructure Engineer",
        "THG Ingenuity &nbsp;•&nbsp; November 2021 – March 2026 (4 yrs 5 mos)",
        [
            "Provided L3 technical support across bare metal, VPS, and cloud Linux: incidents, hardware diagnostics, firewalls (iptables/nftables), storage (RAID/LVM), DNS/SSL, and application-layer faults. Escalation point for critical incidents and VIP clients.",
            "Handled day-to-day infrastructure: OS installs, performance tuning, and customer and internal environments, including eight months with Linux Operations.",
            "Built a support dashboard across three ticket systems, with role-based access and a two-tier cache. Page load fell from about 2–5 seconds to under 50ms (about 40x).",
            "Built out-of-hours alerting for 19 VIP clients. It caught 5–10 incidents a week, with four escalation tiers, deduplication, and an audit log.",
            "Automated Zabbix onboarding with Ansible, from 1–2 hours to about 5 minutes, across 500+ servers. Modern-OS failures on Rocky 9 and AlmaLinux 9 fell to zero.",
            "Implemented active-passive disaster recovery with 60-second replication between two data centres, with documented cutover and failback procedures.",
            "Wrote runbooks and knowledge-base articles so common work was documented.",
        ],
    )

    add_role(
        "Hosting Support Engineer",
        "THG Ingenuity &nbsp;•&nbsp; September 2020 – November 2021 (1 yr 3 mos)",
        [
            "Senior technician and escalation point for complex hosting issues across shared, VPS, and dedicated servers (DNS, web, email, SSL/TLS, cPanel/Plesk), working with the development and billing teams. Kept the knowledge base current.",
        ],
    )

    add_role(
        "Infrastructure Technician Apprentice",
        "THG Ingenuity &nbsp;•&nbsp; August 2019 – September 2020 (1 yr 2 mos)",
        [
            "Provided technical support by phone, email, and live chat. Worked with Hyper-V, Windows Server, and PowerShell, and maintained hosting process documentation.",
        ],
    )

    story.append(KeepTogether([
        hr(),
        Paragraph("EDUCATION &amp; CERTIFICATIONS", styles["SectionHeader"]),
        Paragraph(
            "• Completed the BCS Level 3 Infrastructure Technician apprenticeship.",
            styles["Bullet"],
        ),
        Paragraph(
            "• VMware VCTA–DCV &nbsp;•&nbsp; Microsoft MTA (Networking, Cloud, Mobility &amp; Device).",
            styles["Bullet"],
        ),
        Paragraph(
            "• Studying towards RHCSA. RHCE coursework is in progress (self-directed labs and coursework).",
            styles["Bullet"],
        ),
    ]))

    doc.build(story)


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "Matt_Hodges_CV.pdf")
    build_pdf(target)
    print(f"Generated CV PDF at: {target}")
