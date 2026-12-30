# Survey design and administration

This portfolio contains three survey concepts. The demonstrated ETL and Power BI integration is scoped to Student Engagement.

## Student Engagement instrument

| Export field | Purpose | Technique |
|---|---|---|
| Q1 | University email | Case-insensitive regex: `^s[0-9]+@nwmissouri\.edu$` |
| Q2 | Student ID | Length/content validation; pilot ETL provisionally accepts nine or ten digits pending institutional definition |
| Q3 | Academic term | Single choice; current term reported by respondent |
| Q4 | Academic program | Single choice |
| Q5 | Other program | Display logic only when Other is selected |
| Q6 | Event attendance count | Nonnegative integer validation |
| Q7_1 | Academic satisfaction | Four-point scale; term inserted using piped text |
| Q13 | Services used | Yes/No; controls skip logic |
| Q8_1 | Services satisfaction | Four-point scale, skipped for non-users |
| Q9_1 | Campus belonging | Five-point scale in current version |
| Q10 | Positive feedback | Open text, request response |
| Q11 | Suggested improvement | Open text, request response |

Embedded fields include source_survey, environment, capture_ts and survey_version. The term question is the reporting term; the collection_term embedded field was removed to avoid inconsistent reporting. The pilot capture timestamp was blank in the first export, so reporting uses RecordedDate instead.

## Distribution

In a real institutional workflow, the SIS provides an authorized eligible-student population. Import eligible contact data into the Qualtrics directory and create a survey-specific mailing list. An eligible licensed account can distribute invitations containing unique survey links and send targeted reminders. This personal pilot used 15 fictional contacts with safe placeholder email addresses, generated personal links and manually submitted test responses; the account did not support native invitation email delivery. The personal links and distribution CSV are not public artifacts.

## Coding reference

- Term codes: 1 Fall 2025; 2 Spring 2026; 3 Summer 2026; 6 Fall 2026; 7 Spring 2027.
- Program codes: 1 B.S. Information Systems; 2 B.A. Economics; 3 M.S. Information Systems; 4 Other.
- Academic and services satisfaction: 1 Very Dissatisfied; 2 Moderately satisfied; 3 Satisfied; 4 Very Satisfied.
- Current belonging: 1 Not at all; 2 Slightly; 3 Moderately; 4 Very much; 5 Extremely.
- Services usage: 1 Yes; 2 No (assumed from implemented pilot logic; verify recodes when adapting).

The satisfaction scale is preserved as used in this pilot; for a future redesign, consider a symmetric scale with balanced response options and assign a new instrument version, rather than changing labels retrospectively.
