# Global Natural Remedies Database

A comprehensive, evidence-graded database of natural remedies with rigorous scientific curation, designed for healthcare professionals, researchers, and the general public.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.12+-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue.svg)

## 🌿 Overview

The Global Natural Remedies Database is designed to bridge the gap between traditional medicine knowledge and modern scientific evidence. It provides:

- **Evidence-graded remedy profiles** - Every remedy-condition relationship is graded on a 1-5 evidence scale
- **Comprehensive safety data** - Drug interactions, contraindications, and adverse events
- **Automated literature monitoring** - PubMed integration for continuous evidence updates
- **Multi-stage curation workflow** - Quality control through expert review

## 📊 Evidence Grading System

| Level | Description | Evidence Type |
|-------|-------------|---------------|
| 1 | Strong Evidence | Multiple large RCTs or meta-analyses with consistent positive findings |
| 2 | Good Evidence | Large RCT or multiple moderate RCTs with positive findings |
| 3 | Moderate Evidence | Smaller RCTs, quasi-experimental, or observational studies |
| 4 | Limited Evidence | Case reports, expert opinion, or limited observational data |
| 5 | Traditional Use | Traditional use only, in vitro/animal studies, theoretical basis |

## 🏗️ Architecture

```
global-remedies-db/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── models/            # SQLAlchemy data models
│   │   │   ├── organisms.py   # Natural remedy organisms
│   │   │   ├── compounds.py   # Active compounds
│   │   │   ├── indications.py # Health conditions
│   │   │   ├── evidence.py    # Research evidence
│   │   │   ├── safety.py      # Safety profiles
│   │   │   └── curators.py    # Editorial workflow
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # Business logic
│   │   │   ├── evidence_grading.py    # Automated grading
│   │   │   ├── data_validation.py     # Entry validation
│   │   │   ├── clinical_protocol.py   # Protocol generator
│   │   │   ├── editorial_workflow.py  # Curation workflow
│   │   │   └── research_api.py        # Research partner API
│   │   ├── ingestion/         # Data pipelines
│   │   │   └── pubmed.py      # PubMed integration
│   │   └── database/          # DB configuration
│   ├── main.py                # Application entry
│   ├── seed_data.py           # Sample data seeding
│   └── requirements.txt
├── frontend/                   # React/TypeScript frontend
│   ├── src/
│   │   ├── pages/             # React pages
│   │   ├── components/        # Reusable components
│   │   └── api/               # API client
│   └── package.json
├── docker-compose.yml          # Multi-service deployment
├── Dockerfile                  # Container builds
└── nginx.conf                  # Production proxy config
```

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- Node.js 20+
- Docker & Docker Compose (for production deployment)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/global-remedies-db.git
   cd global-remedies-db
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Initialize Database & Seed Data**
   ```bash
   python seed_data.py
   ```

4. **Start Backend Server**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

5. **Frontend Setup** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:5173
   - API Documentation: http://localhost:8000/docs
   - Admin Dashboard: http://localhost:5173/admin

### VPS Deployment (Contabo)

The application is configured for deployment to a Contabo VPS using the provided `deploy.sh` script.

1. **Deploy to VPS**
   ```bash
   ./deploy.sh
   ```

2. **Access Production**
   - Frontend: http://209.126.1.127:8082
   - API: http://209.126.1.127:8082/api/v1
   - Documentation: http://209.126.1.127:8082/docs

*Note: Port 8082 is used for the frontend to avoid conflict with host-level Nginx services.*

### Production Deployment

```bash
# Set environment variables
cp .env.example .env
# Edit .env with production values

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend
```

## 📚 API Documentation

### Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/search` | GET | Full-text search across remedies and conditions |
| `/api/v1/remedies` | GET | List all remedies with pagination |
| `/api/v1/remedies/{id}` | GET | Get detailed remedy information |
| `/api/v1/conditions/{id}` | GET | Get condition details |
| `/api/v1/interactions/check` | POST | Check herb-drug interactions |
| `/api/v1/ingest/pubmed` | POST | Ingest articles from PubMed |

### Example: Search Request

```bash
curl "http://localhost:8000/api/v1/search?q=turmeric&type=remedy"
```

### Example: Check Interactions

```bash
curl -X POST "http://localhost:8000/api/v1/interactions/check" \
  -H "Content-Type: application/json" \
  -d '{"remedies": [1, 2], "drugs": ["warfarin"]}'
```

## 🗃️ Data Models

### Core Entities

- **Organism** - Natural remedy sources (plants, fungi, etc.)
- **Compound** - Active chemical compounds
- **Indication** - Health conditions (with ICD-11 codes)
- **RemedyIndication** - Remedy-condition relationships with evidence grades
- **EvidenceItem** - Research articles and clinical trials
- **SafetyProfile** - Adverse events, interactions, contraindications

### Editorial Entities

- **Curator** - Database contributors and reviewers
- **Submission** - Content submissions for review
- **ReviewRecord** - Audit trail for editorial decisions
- **ResearchGap** - Identified gaps requiring further research

## 🔬 Services

### Evidence Grading Service

Automatically calculates evidence levels based on:
- Number and size of RCTs
- Meta-analyses and systematic reviews
- Study quality (Jadad scores, risk of bias)
- Effect sizes and confidence intervals

```python
from app.services import grade_evidence

level, certainty = grade_evidence(
    rct_count=5,
    rct_total_participants=400,
    meta_analyses_count=1
)
# Returns: (2, "moderate")
```

### Clinical Protocol Generator

Generates personalized treatment protocols for healthcare professionals:

```python
from app.services import ClinicalProtocolGenerator

generator = ClinicalProtocolGenerator(db)
protocol = await generator.generate_protocol(patient_profile)
```

### PubMed Ingester

Automated literature mining with quality assessment:

```python
from app.ingestion.pubmed import PubMedIngester

async with PubMedIngester() as ingester:
    results = await ingester.ingest_to_database(
        db=session,
        query="curcumin AND inflammation",
        max_results=50
    )
```

## 🔐 Security

- JWT-based authentication for curators
- Role-based access control (admin, lead_curator, curator, contributor, researcher)
- Conflict of interest tracking
- Rate limiting on public API
- Research API with institutional verification

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest tests/ -v

# Frontend tests
cd frontend
npm test
```

## 📈 Monitoring

The application includes:
- Health check endpoints (`/api/v1/health`)
- Prometheus metrics export
- Structured logging
- Database backup automation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Contribution Guidelines

- All remedy data must include evidence citations
- New compounds require safety profile assessment
- Traditional use claims must cite primary sources
- Follow the data validation schema

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- NCBI/PubMed for research literature access
- Traditional medicine practitioners worldwide
- Open source community contributors

## 📞 Contact

- Project Website: https://naturalhealthdb.org
- Documentation: https://docs.naturalhealthdb.org
- Research API: https://api.naturalhealthdb.org

---

**Disclaimer**: This database is for educational and research purposes only. It is not intended to provide medical advice. Always consult with a qualified healthcare provider before making any treatment decisions.
