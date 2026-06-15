# 📊 Attendance Calculator

A sleek, modern attendance tracking tool that helps students monitor their class attendance, calculate percentages, and understand exactly how many classes they can skip — or need to attend — to meet the 75% threshold.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=flat&logo=bootstrap&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat&logo=chartdotjs&logoColor=white)

## ✨ Features

- **Add Subjects** — Enter subject name, total classes, and attended classes
- **Attendance Percentage** — Auto-calculated per subject and overall
- **75% Threshold Advisory** — Know exactly how many classes you can skip or must attend
- **Color-Coded Status** — Green (≥85%), Yellow (75–84%), Red (<75%)
- **Doughnut Chart** — Visual attendance breakdown across all subjects
- **Subject Cards** — Beautiful per-subject cards with progress bars
- **Edit & Delete** — Modify or remove subjects anytime
- **Persistent Data** — Everything saved in localStorage

## 🚀 Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/attendance-calculator.git
   ```
2. Open `index.html` in your browser.

No build tools or server required — fully static web app.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Structure |
| CSS3 | Glassmorphism dark theme & animations |
| Bootstrap 5 | Responsive layout & components |
| Chart.js | Doughnut chart visualization |
| localStorage | Data persistence |
| Google Fonts (Inter) | Modern typography |

## 📁 Project Structure

```
attendance-calculator/
├── index.html    # Main HTML page
├── style.css     # Custom dark theme styles
├── script.js     # Application logic
├── README.md     # Documentation
└── .gitignore    # Git ignore rules
```

## 🎨 Status Indicators

| Status | Percentage | Meaning |
|---|---|---|
| 🟢 Safe | ≥ 85% | You're doing great |
| 🟡 Warning | 75% – 84% | Be careful with absences |
| 🔴 Danger | < 75% | Need to attend more classes |

## 📝 License

This project is open source and available under the [MIT License](LICENSE).