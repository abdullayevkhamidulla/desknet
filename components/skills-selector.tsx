'use client'

import React from "react"

import { useState, useMemo, useRef, useEffect } from 'react'
import { X, Search, Plus } from 'lucide-react'

// Comprehensive list of IT skills
const ALL_SKILLS = [
  // Operating Systems & Administration
  'Windows Server', 'Windows 10/11', 'Linux Administration', 'Ubuntu', 'CentOS', 'Red Hat Enterprise Linux', 'Debian', 'macOS Administration', 'Unix', 'FreeBSD',
  
  // Networking
  'TCP/IP', 'DNS', 'DHCP', 'VPN', 'Firewall Configuration', 'Network Troubleshooting', 'LAN/WAN', 'VLAN', 'Routing & Switching', 'Network Security',
  'Cisco Networking', 'Juniper Networks', 'Palo Alto', 'Fortinet', 'Meraki', 'Ubiquiti', 'WiFi Configuration', '802.1X', 'Network Monitoring', 'Wireshark',
  'Load Balancing', 'BGP', 'OSPF', 'MPLS', 'SD-WAN', 'Network Architecture', 'Subnetting', 'NAT/PAT', 'QoS',
  
  // Cloud Platforms
  'Amazon Web Services (AWS)', 'Microsoft Azure', 'Google Cloud Platform (GCP)', 'Oracle Cloud', 'IBM Cloud', 'DigitalOcean', 'Linode',
  'AWS EC2', 'AWS S3', 'AWS Lambda', 'AWS RDS', 'AWS CloudFormation', 'Azure Virtual Machines', 'Azure AD', 'Azure DevOps', 'Google Compute Engine',
  'Cloud Migration', 'Cloud Security', 'Cloud Cost Optimization', 'Multi-Cloud Management',
  
  // Virtualization & Containers
  'VMware vSphere', 'VMware ESXi', 'Hyper-V', 'VirtualBox', 'Proxmox', 'KVM', 'Citrix', 'Docker', 'Kubernetes', 'Container Orchestration',
  'OpenStack', 'Podman', 'Docker Compose', 'Helm Charts', 'Container Security',
  
  // Security
  'Cybersecurity', 'Network Security', 'Endpoint Security', 'SIEM', 'Penetration Testing', 'Vulnerability Assessment', 'Security Auditing',
  'Intrusion Detection/Prevention', 'Antivirus/Antimalware', 'Data Loss Prevention', 'Encryption', 'PKI', 'SSL/TLS', 'Identity Management',
  'Access Control', 'Security Compliance', 'GDPR', 'HIPAA', 'PCI-DSS', 'SOC 2', 'ISO 27001', 'Zero Trust Security', 'Incident Response',
  'Threat Analysis', 'Security Operations Center (SOC)', 'Splunk', 'CrowdStrike', 'Carbon Black', 'SentinelOne',
  
  // Directory Services & Identity
  'Active Directory', 'Azure Active Directory', 'LDAP', 'Group Policy (GPO)', 'Single Sign-On (SSO)', 'Multi-Factor Authentication (MFA)',
  'Okta', 'Ping Identity', 'OneLogin', 'ADFS', 'Identity Federation', 'User Provisioning', 'SAML', 'OAuth', 'OpenID Connect',
  
  // Email & Collaboration
  'Microsoft 365', 'Microsoft Exchange', 'Exchange Online', 'Microsoft Teams', 'SharePoint', 'OneDrive', 'Google Workspace',
  'Slack Administration', 'Zoom Administration', 'Email Security', 'Spam Filtering', 'Email Migration', 'Unified Communications',
  
  // Databases
  'Microsoft SQL Server', 'MySQL', 'PostgreSQL', 'Oracle Database', 'MongoDB', 'Redis', 'MariaDB', 'SQLite', 'DynamoDB',
  'Database Administration', 'Database Backup & Recovery', 'SQL Optimization', 'Database Replication', 'High Availability',
  
  // Backup & Disaster Recovery
  'Veeam', 'Acronis', 'Commvault', 'Veritas Backup Exec', 'Azure Backup', 'AWS Backup', 'Disaster Recovery Planning',
  'Business Continuity', 'Data Replication', 'Storage Management', 'SAN', 'NAS', 'RAID Configuration',
  
  // Monitoring & Management
  'Nagios', 'Zabbix', 'Prometheus', 'Grafana', 'Datadog', 'New Relic', 'SolarWinds', 'PRTG', 'LogicMonitor',
  'ELK Stack', 'Splunk', 'System Monitoring', 'Application Performance Monitoring', 'Log Analysis', 'Alerting',
  
  // IT Service Management
  'ServiceNow', 'Jira Service Management', 'Zendesk', 'Freshdesk', 'ConnectWise', 'ManageEngine', 'BMC Remedy',
  'ITIL', 'Incident Management', 'Problem Management', 'Change Management', 'Service Desk', 'Ticketing Systems',
  
  // DevOps & Automation
  'DevOps', 'CI/CD', 'Jenkins', 'GitLab CI/CD', 'GitHub Actions', 'Azure DevOps', 'Terraform', 'Ansible', 'Puppet', 'Chef',
  'Infrastructure as Code', 'Configuration Management', 'Automation Scripting', 'ArgoCD', 'CircleCI', 'Travis CI',
  
  // Programming & Scripting
  'PowerShell', 'Bash Scripting', 'Python', 'JavaScript', 'TypeScript', 'C#', 'Java', 'Go', 'Ruby', 'Perl', 'PHP',
  'Shell Scripting', 'Batch Scripting', 'VBScript', 'SQL', 'REST APIs', 'GraphQL',
  
  // Hardware & Infrastructure
  'Server Hardware', 'PC Hardware', 'Laptop Repair', 'Printer Support', 'Network Hardware', 'Cable Management', 'Data Center Operations',
  'Hardware Troubleshooting', 'Hardware Deployment', 'Asset Management', 'Inventory Management', 'BIOS/UEFI', 'Firmware Updates',
  
  // Desktop Support
  'Desktop Support', 'Help Desk', 'Remote Support', 'User Training', 'Software Installation', 'Software Troubleshooting',
  'Peripheral Support', 'Mobile Device Support', 'Remote Desktop', 'TeamViewer', 'AnyDesk', 'LogMeIn',
  
  // Mobile Device Management
  'Microsoft Intune', 'Jamf', 'VMware Workspace ONE', 'MobileIron', 'Kandji', 'BYOD Management', 'Mobile Security',
  'iOS Management', 'Android Enterprise', 'Device Enrollment', 'MDM Policies',
  
  // Web Technologies
  'IIS', 'Apache', 'Nginx', 'Web Server Administration', 'SSL Certificates', 'Web Application Firewall', 'CDN', 'Cloudflare',
  'Web Hosting', 'Domain Management', 'WordPress Administration', 'CMS Administration',
  
  // Version Control
  'Git', 'GitHub', 'GitLab', 'Bitbucket', 'SVN', 'Version Control', 'Code Review', 'Branch Management',
  
  // Project Management & Soft Skills
  'Project Management', 'Agile/Scrum', 'Kanban', 'Technical Documentation', 'User Documentation', 'Training Delivery',
  'Vendor Management', 'Budget Management', 'Team Leadership', 'Client Communication', 'Problem Solving', 'Troubleshooting',
  
  // Certifications (as skills)
  'CompTIA A+', 'CompTIA Network+', 'CompTIA Security+', 'CompTIA Cloud+', 'CompTIA Server+',
  'CCNA', 'CCNP', 'CCIE', 'MCSA', 'MCSE', 'Azure Administrator', 'Azure Solutions Architect',
  'AWS Certified Solutions Architect', 'AWS Certified SysOps', 'AWS Certified Developer',
  'Google Cloud Certified', 'VMware VCP', 'Certified Ethical Hacker (CEH)', 'CISSP', 'CISM',
  'ITIL Foundation', 'ITIL Practitioner', 'PMP', 'Prince2', 'Linux+', 'LPIC-1', 'LPIC-2', 'RHCSA', 'RHCE',
].sort()

interface SkillsSelectorProps {
  value: string[]
  onChange: (skills: string[]) => void
}

export function SkillsSelector({ value, onChange }: SkillsSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Filter skills based on search query
  const filteredSkills = useMemo(() => {
    if (!searchQuery.trim()) {
      return ALL_SKILLS.filter(skill => !value.includes(skill)).slice(0, 15)
    }
    const query = searchQuery.toLowerCase()
    return ALL_SKILLS.filter(
      skill => skill.toLowerCase().includes(query) && !value.includes(skill)
    ).slice(0, 15)
  }, [searchQuery, value])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const addSkill = (skill: string) => {
    if (!value.includes(skill)) {
      onChange([...value, skill])
    }
    setSearchQuery('')
    setIsOpen(false)
  }

  const removeSkill = (skillToRemove: string) => {
    onChange(value.filter(skill => skill !== skillToRemove))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      e.preventDefault()
      // If there's a matching skill in the dropdown, add it
      if (filteredSkills.length > 0) {
        addSkill(filteredSkills[0])
      } else if (searchQuery.trim()) {
        // Allow custom skills
        addSkill(searchQuery.trim())
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setIsOpen(true)
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search skills (e.g., Windows, AWS, Python...)"
            className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-slate-900 placeholder:text-slate-400"
          />
        </div>

        {/* Dropdown */}
        {isOpen && filteredSkills.length > 0 && (
          <div
            ref={dropdownRef}
            className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-64 overflow-y-auto"
          >
            {filteredSkills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => addSkill(skill)}
                className="w-full px-4 py-2.5 text-left hover:bg-teal-50 text-slate-700 hover:text-teal-700 flex items-center gap-2 transition-colors"
              >
                <Plus className="h-4 w-4 text-teal-500" />
                {skill}
              </button>
            ))}
            {searchQuery.trim() && !ALL_SKILLS.some(s => s.toLowerCase() === searchQuery.toLowerCase()) && (
              <button
                type="button"
                onClick={() => addSkill(searchQuery.trim())}
                className="w-full px-4 py-2.5 text-left hover:bg-blue-50 text-blue-600 flex items-center gap-2 border-t border-slate-100"
              >
                <Plus className="h-4 w-4" />
                Add custom: "{searchQuery.trim()}"
              </button>
            )}
          </div>
        )}
      </div>

      {/* Selected Skills */}
      {value.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-600">Selected Skills ({value.length})</p>
          <div className="flex flex-wrap gap-2">
            {value.map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 border border-teal-200 text-teal-700 rounded-full text-sm font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-teal-500 hover:text-teal-700 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {value.length === 0 && (
        <p className="text-sm text-slate-500">Start typing to search and add skills</p>
      )}
    </div>
  )
}

export default SkillsSelector
