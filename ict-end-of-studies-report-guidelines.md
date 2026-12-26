# Recommendations for ICT End-of-Studies Report

**Author:** Dr. Taha Ben Salah

## Version History

| Version | Responsible | Date       | Description            |
|---------|-------------|------------|------------------------|
| 1.1     | TBS         | 2026/12/20 | Fixes: person rule, introduction scope, lists, tables, missing images; link to master's thesis guide |
| 1.0     | TBS         | 2026/05/04 | Update                 |
| 0.6.2   | TBS         | 2023/08/23 | Update                 |
| 0.6.1   | TBS         | 2017/06/22 | Update                 |
| 0.6     | TBS         | 2017/06/18 | Linguistic corrections |
| 0.5     | TBS         | 2013/06/08 | Initial version        |

---

## 1. Recommended Structure

This document is not intended as a template for an end‑of‑studies report (for engineering schools), but rather as an outline and a set of recommendations that the student engineer can follow to better structure their report according to their project’s specificities.

For a research master's thesis (state of the art, method, experiments, results and discussion), see the companion document [Recommendations for a Master's Thesis Report](master-thesis-report-guidelines.md).

### 1.1. Dedications

A dedication is a personal acknowledgment (to one or more family members) to whom the work is dedicated. It is not addressed to fellow students.

Dedications are not mandatory.

| Disposition                |                                             |
|----------------------------|---------------------------------------------|
| Without numbering          | Orphan page (separate page, no page number) |

### 1.2. Acknowledgments

Generally, one thanks all those who contributed, directly or indirectly, to the project’s implementation (purely non‑personal). Examples: the company, the school, the jury, classmates, supervisors, etc. Family members are not thanked. Acknowledgments are mandatory. Note that “acknowledgments” is always plural.

It is always good practice to thank the jury members, as long as their names are known. Always thank the supervisors (in case you had forgotten!).

It is customary to start with the highest‑ranking persons (School Director, Company Manager) before moving down to the direct supervisors.

| Disposition                |                                             |
|----------------------------|---------------------------------------------|
| Without numbering          | Orphan page (separate page, no page number) |

### 1.3. Abstract (French)

The abstract (in French) and the Arabic summary are used for indexing the report in databases. Using standardised technical terms is crucial.

A brief description containing the following elements:

- Problem statement (the interest)
- Work performed (what has been done)
- An abstract describes what **has been** done, not what must be done. It is not an introduction, therefore it is not general but very specific to your project. An abstract should not exceed 100 words. It must also include the system’s key concepts and technologies.
- Limit keywords to 5 or 6 at most, ordered from most general to most technical.
- For a research master's thesis, the abstract is longer (one paragraph of 200–250 words, with numbered results): see the [master's thesis guide](master-thesis-report-guidelines.md), rule R-40.

| Disposition                |                                             |
|----------------------------|---------------------------------------------|
| Without numbering          | Orphan page (separate page, no page number) |

### 1.4. Abstract (English)

- Same ideas as the French abstract, written in English.
- Avoid word‑for‑word translation.

| Disposition                                                                       |                                             |
|-----------------------------------------------------------------------------------|---------------------------------------------|
| Without numbering                                                                 | Orphan page (separate page, no page number) |
| May appear on the same page as the French abstract                                |                                             |

### 1.5. Abstract (Arabic)

- Same ideas as the French abstract, written in Arabic.
- Avoid word‑for‑word translation.
- It is a good idea to include it, even if it is tricky for scientific projects with keywords. Technical terms are not translated.

| Disposition                                                                       |                                             |
|-----------------------------------------------------------------------------------|---------------------------------------------|
| Without numbering                                                                 | Orphan page (separate page, no page number) |
| May appear on the same page as the French abstract                                |                                             |

### 1.6. Table of Contents

- Do not confuse the “summary” (global overview, often at the beginning) with the “table of contents” (exhaustive, often at the end; although the current trend is to put the complete table at the beginning).
- Recommendation: automatic generation via heading styles (Word/LaTeX).
- Level of detail: up to level 3 (e.g., 1.1.1).
- No numbering in the title.
- Use the standard automatic format.

### 1.7. Lists of Figures and Tables

- Essential for an engineering report.
- List of figures: number, caption, page.
- List of tables: number, caption, page.
- The captions in the lists must match the captions in the text word for word.
- No numbering in the title.
- Use the standard automatic format.

### 1.8. List of Abbreviations and Symbols

- List of abbreviations: sorted alphabetically (very useful for technical acronyms). Each abbreviation is also defined at its first use in the text.
- List of symbols (if the report contains equations): symbol, meaning, unit. A symbol keeps one meaning throughout the report.
- No numbering in the title.

### 1.9. General Introduction

This is where you set the scene. It must answer three questions: Why? (Context), What? (Objective), and How? (Outline).

- Layout: First page numbered with Arabic numerals (1, 2, 3…).
- The funnel rule: the introduction should follow a funnel shape – start from the global business sector (e.g., Logistics 4.0), move to the company’s specific problem, and end with the intern’s precise assignment.

#### 1.9.1. Content

- Begin by introducing the **general context** of the project – a general idea that leads to the problem.
- Avoid overly broad introductions.
- Possibly introduce the company (1 page max).
- Avoid including company logos.
- State the objective of the project in one or two sentences, without detailing the solution.
- End by outlining the rest: the report plan (Chapter 1 focuses on …)
- The detailed general concepts and the problem statement are not part of this 1–2 page introduction: they open the first chapter (sections 1.9.2 and 1.9.3 below).

| Disposition                                                  |                                                     |
|--------------------------------------------------------------|-----------------------------------------------------|
| Without numbering, no title                                  | One (full) page, at most two pages, never more     |
| If a title is mentioned, it could be “General Introduction” or “Preamble” |                                                     |

#### 1.9.2. General Concepts

Sections 1.9.2 and 1.9.3 form the beginning of the first chapter (project context), after the General Introduction.

- Go into more detail on the general concepts of the project.
- Present technologies in a broad sense. This refers to technologies related to the subject, not the implementation technologies. For example, if the subject is authentication, discuss Identity Provider Systems (IPS) without naming specific products. If the subject is purely DevOps, you may discuss Cloud and its close relationship with DevOps. In short, remain general while covering important technical concepts so the reader can follow your dissertation.

#### 1.9.3. Problem Statement

Answer the following questions:

- Why was the project requested by this client (what constraints/limitations do they face)?
- Why was the project requested now (why have these limitations become important)?

### 1.10. Study of Existing Systems and State of the Art

Once the problem is stated, investigate how the client and third parties (other companies, other than your client) have responded to the same need/problem.

#### 1.10.1. Study of Existing Systems

Partial or global solutions within the company (the client).

- In other words, before trying to carry out this project, how did the company manage its problem?
- Emphasise the disadvantages and limitations of the adopted solution.
- Limit to screenshots of existing applications without going into their technical details (design, architecture, technical choices).
- Objective critique: Criticising the existing does not mean saying the previous work was “bad”, but that it is no longer suitable (technical obsolescence, change of scale, new regulations).
- Gap analysis: Clearly identify the gap between “what is” (As‑Is) and “what should be” (To‑Be).

#### 1.10.2. State of the Art

Partial or global solutions by third parties – i.e., other commercial or open‑source projects that address the problem (even partially).

- Provide screenshots of similar projects.
- Collect functional and technical characteristics.
- Compare and critique the solutions.
- Identify comparison axes (related to what you will develop, without yet saying that you will do so). Draw a comparison table. Describe the table with a paragraph that ultimately demonstrates that none of the found solutions is adequate (at worst, state that it is a commercial solution, for example too expensive).
- DO NOT propose a solution – it is only about detecting positive and (especially) negative elements and limitations of what exists.
- The comparison table: This is a crucial point. Specify that the comparison criteria must be objective (Cost, Performance, Scalability, Security, Open‑Source vs Proprietary licence).
- The table must not be “dropped in”. Each significant row or column should be commented on to justify the conclusion.

#### 1.10.3. Formalism

Briefly present the paradigms and formalisms adopted.

- Formalisms for textual description: Merise (obsolete), UML, ODT (also obsolete), …
- Development processes: Agile, Scrum, …
- Also discuss the reverse‑engineering formalism if dealing with a reverse‑engineering project.
- Justification of choice: Beyond presenting Scrum or UML, the student must explain why that choice is relevant for their specific project (e.g., “Scrum was chosen for its flexibility in the face of changing requirements”).
- Reminder about tools: Clearly distinguish the formalism (UML) from the tool (StarUML, LucidChart, PlantUML).

### 1.11. Reverse Engineering

This chapter should only appear in the case of reverse‑engineering projects.

#### 1.11.1. Reverse Engineering

Discuss the technical choices, frameworks, etc., adopted in the existing application.

#### 1.11.2. Reverse Design

##### 1.11.2.1. Physical Architecture

##### 1.11.2.2. Logical Architecture

###### Conceptual Models
Discuss the conceptual choices (design patterns, architectures, …) adopted in the existing application.

###### Modular Decomposition
Discuss existing modules using package diagrams (modules) and class diagrams (if needed) for the static part. If necessary, describe interactions between modules dynamically using a sequence diagram.

###### Reverse Specification of Requirements
Detect existing functionalities with a brief description using use‑case diagrams.

### 1.12. Specifications

#### 1.12.1. Requirements Definition

- Static (use cases)
- Dynamic (sequence, state‑transition, activity, collaboration, …)

Remind the problem and present the specifications in a semi‑formal way (avoid ambiguities), often using UML use cases.

Note: In an official technical document (in industry), ALL use cases must be described. However, in an end‑of‑studies report, only the most relevant use cases will be treated (avoid describing equivalent use cases repeatedly).

#### 1.12.2. Actor Definition

Define each actor that can interact with the solution. Specify the types of actors:

- **Primary vs Secondary Actor**
    - Primary actor: the user, the one for whom the system was initially designed.
    - Secondary actor: other users – the administrator, etc.
- **Human vs Logical Actor**
    - Human actor: a physical person (client, administrator, …).
    - Logical actor: hardware (peripherals, …), software (server, another application), or temporal (a deadline).
- **Active vs Passive Actor**
    - Active actor uses the system.
    - Passive actor is used by the system.
- **External vs Internal Actor**
    - External actor is not part of the system; it uses the system or is invoked by it.
    - Internal actor is part of the system. It describes a deadline (Scheduler) or an internal event that triggers a use case.
        - *Caution*: In pure UML, an actor is by definition external to the system. If a “Scheduler” triggers an event, it is considered an external (temporal) actor that stimulates the system. If the element is “inside” the code, it is generally not a use‑case actor.
- **Role vs Person**
    - An actor represents a role, not a physical person.
    - The same person can be “Teacher” and “Administrator”.

#### 1.12.3. Target System

Start with the general use‑case diagram (in terms of overall functionalities) that includes all actors and all functions as seen by each actor.

> *Example figure (to be added to the repository): general use-case diagram.*

- The global diagram can quickly become unreadable, so simplify it.
- **Include and Extend relationships** – do not overuse them.
    - `include`: for mandatory behaviour (e.g., Authenticate).
    - `extend`: for optional or exceptional behaviour (e.g., Request help).

#### 1.12.4. Functionality 1

Define the use case. Draw a detailed use‑case diagram for this functionality. Also add a sequence diagram (or any other dynamic diagram) to explain the system dynamics. This often includes three elements: the primary actor, the system, and the external (passive) actors.

> *Example figure (to be added to the repository): detailed use-case diagram.*

##### Textual Description

An explanatory description of the use case.

- Writing style: Use short sentences in the present indicative.
    - Example: “1. The user enters their credentials. 2. The system verifies the validity …”
- Separation of responsibilities: Clearly distinguish the user’s action from the system’s reaction.

##### Description Card (Two‑column table)

| Attribute              | Description                                                                                                                                                                                                                                                                                                                                                            |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Title                  | Authentication                                                                                                                                                                                                                                                                                                                                                         |
| ID                     | UC‑001                                                                                                                                                                                                                                                                                                                                                                 |
| Revision               | v1‑TBS‑2011‑10‑13                                                                                                                                                                                                                                                                                                                                                      |
| Primary Actor          | Operator                                                                                                                                                                                                                                                                                                                                                               |
| Secondary Actors       | N/A                                                                                                                                                                                                                                                                                                                                                                    |
| Description            | This use case describes the steps necessary to use the system. It is a necessary step for all subsequent use cases.                                                                                                                                                                                                                                                   |
| Preconditions          | The application is installed on the mobile device.                                                                                                                                                                                                                                                                                                                     |
| Postconditions         | Once the application is launched, the operator is prompted to enter their login and password, then presses “Enter”.                                                                                                                                                                                                                                                    |
| Nominal Scenario       | 1- The operator launches the application.<br>2- The operator enters their login.<br>3- The operator enters their password.<br>4- The operator presses the “Connect” button.                                                                                                                                                                                             |
| Alternative Scenario 1 | When the operator uses the application more than once on the same terminal, they may skip entering the login (step 2) because it is already filled (but remains modifiable) – the system remembers the last login used.                                                                                                                                                 |
| Alternative Scenario 2 | The user may press “Enter” instead of clicking the button (step 4).                                                                                                                                                                                                                                                                                                    |
| Exception Scenario     | If the login or password is incorrect, the system rejects the authentication with a message “login or password incorrect”. No blocking system is provided if authentication fails several times in a row.                                                                                                                                                              |
| Integrity Constraints  | `login`: alphanumeric, nullable: yes, case‑sensitive, length 3‑20<br>`password`: alphanumeric, nullable: yes, case‑sensitive, length 3‑20                                                                                                                                                                                                                                |
| Logical Constraints    | The login and password must correspond to an existing user in the system.<br>The login and password are not taken from SAGE but from a local configuration.                                                                                                                                                                                                           |
| Visual Constraints     | Password entry is not visible.                                                                                                                                                                                                                                                                                                                                         |
| Special Specifications | This page is the default page when any security problem occurs.                                                                                                                                                                                                                                                                                                        |

- Each use‑case diagram is detailed temporally with a sequence diagram.
- Sequence diagrams: Use combined fragments (alt, loop, opt) to replace old collaboration diagrams that are less readable for conditional logic.
- Consistency: The name of a use case in the diagram must be strictly identical to the title in its textual description.
- Diagram callouts: “Every diagram must be preceded by an introductory paragraph and followed by a technical interpretation.”

### 1.13. Design

This is the solution itself.

#### 1.13.1. Physical Architecture

- Draw a deployment diagram describing the hardware components (nodes) involved.
- It is common to also include software components in the deployment diagram.
- The finest level could be a deployment “file” (e.g., a DLL, a WAR, an EAR).
- The diagram also includes OS and application servers (database server, application server), not forgetting communication protocols/frameworks (TCP/IP, JDBC/OLEDB) and versions.
- Topology: distinguish environments (Development, Test, Production) if necessary.
- Flows: Add directional arrows on communication links to indicate who initiates the connection (e.g., the Web Server initiates a JDBC request to the Database Server).
- Security: Show firewalls or zones (DMZ, private network) if the project has a strong network dimension.

Example:

> *Example figure (to be added to the repository): physical architecture (deployment diagram).*

#### 1.13.2. Logical Architecture

Here we describe all components one by one in the context of a well‑defined conceptual choice (3‑tier, MVC, pyramid, etc.).

- **Golden Rule:** A change in the code of the “Data” layer should never force a modification in the “Presentation” layer. If it does, your coupling is too strong.

##### Conceptual Models

List the design patterns used (MVC, MVVM, ECB, 3‑Tiers, Pyramid, MicroServices, …).

##### Modular Decomposition

Package diagram that describes the vertical decomposition (in terms of application modules) and horizontal decomposition (generally in terms of 3‑tier layers).

An application module is a part of the application described by:

- Strong cohesion: consistent and coherent decomposition (do not put elements that may evolve separately).
- Strong encapsulation: all dependencies are well specified.
- Loose coupling: weak dependency (no dependency or measurable dependency).
- Package diagram:
    - Dependency arrows should be directed (generally top‑down: Presentation → Business → Data).
    - A dependency cycle (A depends on B, which depends on A) is a major design error.
- The report must remain understandable even if all diagrams and tables are removed. Often, the paragraphs associated with diagrams describe the content of the diagram by annotating/referencing the figure.

Example:

> *Example figure (to be added to the repository): logical architecture (package diagram).*

#### 1.13.3. Module 1

##### Presentation Model

- Include here class diagrams, sequence diagrams, or collaboration diagrams of the presentation layer. Typically, one would see the classes of the MVC pattern if used.
- User experience: Beyond classes, the navigation diagram (or screen transition diagram) is vital. It allows understanding of the logical sequence of interfaces without looking at the code.
- Note that a class diagram can also represent presentation resource files (e.g., XHTML) even if they are not classes. In that case, add the stereotype `<<view>>` on the associated class.
- The class diagram would also show navigability from one screen to another.

> *Example figure (to be added to the repository): presentation-layer class diagram.*

##### Business (Processing) Model

- Include here class diagrams, sequence diagrams, or collaboration diagrams of the business layer. This contains BO (Business Objects), EJBs, COM, Corba components, etc.
- Pure logic: This layer should be ideally agnostic of the database and the interface. This is where algorithms, calculations, and business rules reside.
- Stereotypes: Use `<<Service>>` or `<<Manager>>` to clarify the role of classes.

> *Example figure (to be added to the repository): business-layer class diagram.*

##### Data Model

- Include here class diagrams that mainly describe the persistence model as well as data access classes (DAOs) if needed. It may also contain the class diagram of DTOs. Often two class diagrams are used: one for Entities and another for DAOs/DTOs (using appropriate stereotypes to separate them). One may consider putting DTOs in a separate diagram if necessary.
- In some cases, describing the data access layer (DAO) is unnecessary because, for example, when using JPA or .NET Entity, the DAL layer is already implemented by the framework and will not be included in the diagrams.
- Entities vs Tables: An entity class diagram (UML) is not a relational schema (MCD/MLD). It shows objects, inheritance, and collections, not primary/foreign keys (except in special cases).
- JPA/Entity Framework case: If the framework does the work, do not reinvent the diagram. However, it is interesting to show how entities are annotated or configured.

> *Example figure (to be added to the repository): data-model class diagram.*

#### 1.13.4. Module N

Follow the same logic as for Module 1.

### 1.14. Implementation

#### 1.14.1. Technical Choices

- It is important that the student does not simply produce a list of logos.
- Argumentation: For each framework (e.g., Spring Boot, Angular, Flutter), the student must answer: “Why this one and not another?” (e.g., ecosystem, performance, prior company expertise).
- Version: Emphasise precise versions (e.g., Java 21 LTS rather than just “Java”). This shows mastery of the technical environment.

##### Software Paradigms
Introduce, if applicable, the paradigm used: Object‑Oriented / Functional Programming, Aspect‑Oriented, …

One may also discuss the benefit of using an ORM (without naming it) here, etc.

##### Programming Frameworks
Present the frameworks used (naming them) after discussing existing frameworks and explaining the choices and application constraints.

##### Application Servers
Present the application servers, database servers, etc., used after discussing existing servers.

#### 1.14.2. Technical Problems

- Expose the technical problems encountered and how they were overcome.
- This is often the part most appreciated by juries because it shows the student’s maturity.
- Advice: Use the S.T.A.R. method (Situation, Task, Action, Result) to describe a complex bug or integration challenge (e.g., performance problem with an SQL query, Maven/Gradle dependency conflict).

#### 1.14.3. Screenshots

- A few screenshots describing the application.
- Explanatory captions: A screenshot must not be “naked”. It must be accompanied by text explaining what is seen (e.g., “Figure X illustrates the real‑time monitoring interface”).
- Quality: Prohibit photos of screens taken with a phone. Use clean capture tools.

#### 1.14.4. Testing and Validation

Discuss the importance of test and validation plans.

##### Test Environment
Describe the test environment, comparing it to the deployment environment (draw a new deployment diagram).

##### Unit Tests
- Discuss the choices of unit test frameworks and tools used (JUnit, NUnit, …). Describe one or two test scenarios, specifying the (generally positive) results of their application.
- Link with Design: Unit tests must validate the business rules defined in the processing layer.
- The magic number: For coverage tests (JaCoCo), 100% is rarely the goal, but critical parts must be covered.

##### Integration Tests
- Discuss the choices of continuous integration server (CI: Jenkins, Hudson, …) if applicable. Discuss the scope of the integration tests used (integration between the module and the existing application, integration with an LDAP server, etc.).
- The pipeline: If the student uses Jenkins or GitLab CI, a small pipeline diagram (Build → Test → Deploy) is very rewarding.

##### Coverage Tests
Apply a coverage testing tool and report the results (JCov, JaCoCo, …).

##### Performance Tests
- Apply a stress‑testing tool and report the results (JMeter, HP Load Runner, …).
- Interpretation of results: A JMeter graph without analysis is useless. The student must conclude: “The system supports 100 simultaneous users with an average response time of 200ms, which validates the specifications.”

### 1.15. Conclusion

- Reminder of the problem statement.
- Summary of the solutions provided.
- Opening: Which features could not be developed due to lack of time? What are the areas for improvement?

#### 1.15.1. Summary

Summary of what has been done. Do not include sentences like “I learned interesting things…”. It is often a page summarising each previous chapter.

#### 1.15.2. Perspectives

- Propose perspectives. A perspective is a continuation of your work that you know exactly how to do but did not have time to do. It is not an unfinished task, but a new task you would have liked to add.
- Avoid clichéd sentences like “the application could be improved”.

### 1.16. References

#### 1.16.1. Bibliography

Use the standard format.

#### 1.16.2. Web References

Use the standard format.

### 1.17. Appendices

- Appendices must be referenced in the text.
- Source code (only very complex extracts or specific configurations).
- Simplified installation guides or user manuals.
- Voluminous contractual or technical documents.

#### 1.17.1. Appendix A

#### 1.17.2. Appendix B …

---

## 2. Checklist

### 2.1. Layout

- Chapters should be of homogeneous size (in number of pages).
- Paragraphs must be justified.
- Check spelling.
- Header and footer with page numbers.
- Define a conclusion at the end of each chapter.
- Never exceed 4 levels of numbering (no 1.2.2.3.6, for example).
- A paragraph title should never be “Diagram of …”.
- Never put a space before punctuation. Always put a space after punctuation.
    - French rule for double punctuation (;, :, !, ?): a non‑breaking space before and a space after. For single punctuation (,, .), space only after.
- Widow and orphan lines: Avoid a heading alone at the bottom of a page or a single line of a paragraph isolated at the top of a page.

### 2.2. Language and Expression

- Avoid long sentences.
- Avoid orphan sentences.
- A paragraph should have at least 2 sentences.
- Person: use the passive voice by default (“the work was done…”). Use “I” only to emphasise your own work or contribution, and “we” only for work done as a group. Never use the impersonal “one” (or “on” in French). Follow the school's rule if it specifies otherwise.
- Separate paragraphs consistently (one style for the whole report) and avoid superfluous spacing.
- Never put source code in the report. At most, put it in an appendix and reference it in the body text.
- To keep the report fluent and “understandable even without diagrams”:
    - Guided reading method: “Figure X presents the logical architecture. It distinguishes three main layers. The first, located at the top, manages …”
- Justification of choices: Do not simply say “We use MVC”. Explain why (e.g., “The MVC pattern was chosen to separate business logic from the mobile and web interface, facilitating maintenance”).
- Traceability: A good report shows how one moves from a Requirement (Use Case) to a Class and then to a Table.

### 2.3. Harmony

The volume of chapters must be homogeneous/balanced. If a chapter becomes too short, concatenate it to another chapter. If too large, split it into two.

> “A good end‑of‑studies report is a document that another engineer could take over to continue the project without having to ask you questions.”

### 2.4. References

- No table, image, or figure should be unreferenced (without a label). Each should also be explicitly referenced in the text (e.g., “… as shown in Figure [X].”).
- Redraw simple images yourself.
- Avoid using non‑personal figures; if necessary, add the reference to the source website.
- No text should be copied verbatim from a website except for a definition quote. In the case of a quote, put it in quotation marks and suffix with a reference [X].
- If text is reused with modifications, you must also add the reference [X].
- NEVER PLAGIARISE a report or any other document. If it is a quote, put it in quotes and add a reference to the author.
- All references in the reference list must be used in the report.
- Wikipedia is not a reference. Reference sources are documents and reports whose author is not anonymous and is recognised for their expertise in the field. Acceptable sources include:
- Official documentation (e.g., Oracle documentation for Java, RFC specifications).
- White papers and technical books (e.g., books from O’Reilly, Packt, or Dunod).
- Research articles (e.g., IEEE Xplore, Google Scholar) – highly valuable for a future engineer‑researcher.
- It is advisable to classify sources to facilitate reading by the jury. Example classification:
    - **Books, theses, research reports:** Last name, First name, *Title*, Publisher, Year.
    - **Websites (technical articles, expert blogs):** Author’s name (if known), “Title of the article”, URL, [Accessed on YYYY/MM/DD].
    - **Documentation (framework specs, API):** Entity name (e.g., Spring Team), “Document title”, Version, URL.

### 2.5. Complementary Tools (Recommendations)

- You could add modern solutions that align with “As‑Code” practices:
    - **Diagrams:** Mention PlantUML or Mermaid for those who prefer to generate diagrams from text (very effective for versioning).
    - **Bibliography management:** Use Zotero or Mendeley to automatically generate citations and the bibliography in the correct format.
    - **Proofreading:** Use tools like Grammalecte or Antidote for thorough spelling and grammar checking.

---

## 3. Conclusion of the Guide

> “The report is not merely a narrative of your tasks; it is the proof of your ability to analyse a complex problem, design a robust solution, and validate your results with the rigour of an engineer.”
