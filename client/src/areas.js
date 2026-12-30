export const grupos = {
  'Desenvolvimento e qualidade': {
    Frontend: ['React', 'TypeScript', 'CSS'],
    Backend: ['Node.js', 'Express', 'PostgreSQL'],
    'Full Stack': ['React', 'Node.js', 'PostgreSQL'],
    Mobile: ['React Native', 'Expo', 'TypeScript'],
    'Arquitetura de Software': ['C4', 'OpenAPI', 'Mermaid'],
    'QA e Automação de Testes': ['Playwright', 'JUnit', 'Postman'],
    'Desenvolvimento de Jogos': ['Godot', 'C#', 'Blender'],
    'IoT e Sistemas Embarcados': ['ESP32', 'C++', 'MQTT']
  },
  'Segurança e privacidade': {
    'Cybersegurança': ['SIEM', 'Wireshark', 'NIST CSF'],
    'Segurança de Aplicações (AppSec)': ['OWASP ASVS', 'CodeQL', 'Semgrep'],
    DevSecOps: ['Trivy', 'GitHub Actions', 'Dependabot'],
    'Governança, Riscos e Compliance': ['ISO 27001', 'NIST CSF', 'COBIT'],
    'Privacidade e Proteção de Dados': ['LGPD', 'RIPD', 'OneTrust']
  },
  'Infraestrutura e operações': {
    'Cloud & DevOps': ['Docker', 'Cloud Run', 'GitHub Actions'],
    'Confiabilidade de Sistemas (SRE)': ['Prometheus', 'Grafana', 'OpenTelemetry'],
    'Engenharia de Plataforma': ['Backstage', 'Terraform', 'Kubernetes'],
    'Infraestrutura e Redes': ['Linux', 'Ansible', 'Zabbix'],
    'Suporte Técnico': ['GLPI', 'ITIL', 'Linux']
  },
  'Dados e inteligência artificial': {
    'Dados & IA': ['Python', 'BigQuery', 'Gemini'],
    'Engenharia de Dados': ['Spark', 'Airflow', 'dbt'],
    'Ciência de Dados': ['Python', 'pandas', 'scikit-learn'],
    'Análise de Dados e BI': ['SQL', 'Power BI', 'DAX'],
    'Engenharia de IA e Machine Learning': ['PyTorch', 'Gemini API', 'MLflow'],
    'Administração de Bancos de Dados': ['PostgreSQL', 'Oracle', 'SQL Server']
  },
  'Produto, design e pessoas': {
    'UX e UI Design': ['Figma', 'FigJam', 'Storybook'],
    'Acessibilidade Digital': ['WCAG', 'NVDA', 'axe'],
    'Gestão de Produto': ['Jira', 'Figma', 'Amplitude'],
    'Análise de Negócios': ['BPMN', 'Miro', 'SQL'],
    'Gestão de Projetos e Agilidade': ['Scrum', 'Kanban', 'Jira'],
    'Liderança Técnica': ['ADRs', 'DORA', 'GitHub'],
    'DevRel e Comunidades': ['GitHub', 'Docusaurus', 'OBS Studio'],
    'Educação em Tecnologia': ['Moodle', 'GitHub Classroom', 'Jupyter']
  }
};

export const stacks = Object.assign({}, ...Object.values(grupos));
