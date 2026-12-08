const originals = [
  {
    category: "IAM FUNDAMENTALS",
    title: "Understanding the Joiner, Mover and Leaver lifecycle",
    excerpt: "How employee lifecycle changes should drive account creation, access updates and deprovisioning.",
    paragraphs: [
      "Joiner, Mover and Leaver (JML) describes the main identity lifecycle events in an organization.",
      "Joiner: when a person joins, an identity is created and the required access is requested or provisioned through the organization's process.",
      "Mover: when a person's role, department, manager or location changes, access should be reviewed. Old permissions may need to be removed and new permissions may need approval.",
      "Leaver: when a person leaves, access should be revoked and accounts should be disabled or removed according to policy and application requirements.",
      "In an IGA platform, reliable source data, workflows, approvals, provisioning and reconciliation work together to support the lifecycle."
    ]
  },
  {
    category: "SAVIYNT / IGA",
    title: "Identity, accounts and entitlements",
    excerpt: "A simple way to understand the core objects that connect people to application access.",
    paragraphs: [
      "An identity represents a person in an organization. Identity attributes can include a person's name, email, department, manager and employment status.",
      "An account represents that person's login or account in a target application. One identity can be linked to accounts in several applications.",
      "An entitlement is an access value inside an application, such as a group, permission, role or license. An account may have one or more entitlements.",
      "IGA platforms use correlation and reconciliation to connect identities with accounts and understand the access they hold. Requests, approvals, provisioning and certifications help govern access over time."
    ]
  },
  {
    category: "INTEGRATIONS",
    title: "What happens during JDBC application onboarding?",
    excerpt: "The main steps involved in connecting a relational database to an identity governance platform.",
    paragraphs: [
      "A JDBC integration connects an identity governance platform to a relational database using a driver, connection URL and authorised database account.",
      "A typical onboarding exercise starts with connectivity testing and understanding the source schema. Next, identity or account attributes are mapped and account data is imported.",
      "Entitlement values and account-to-entitlement relationships may also need to be imported so the platform can understand the access held in the application.",
      "Provisioning may use SQL operations for account creation, updates, enablement, disablement or access assignment, depending on the connector and database design.",
      "Always validate the schema, status values, uniqueness constraints and service-account permissions. Test destructive operations in a non-production environment."
    ]
  },
  {
    category: "SAVIYNT / RULE ENGINEERING",
    title: "How Saviynt rules support identity lifecycle automation",
    excerpt: "Where technical rules and user update rules fit into Joiner, Mover and Leaver processes.",
    paragraphs: [
      "Saviynt rules help automate actions and decisions across identity and access-management processes. The exact rule type, trigger and configuration depend on the use case and the tenant setup.",
      "Technical rules are commonly used to evaluate technical conditions and support account-related actions. Examples include create, update or disable account scenarios when an identity or account event meets the configured conditions.",
      "User update rules respond to changes in identity attributes. For example, a department, manager, location or employment-status change may require related identity updates or downstream access review.",
      "For a Joiner, the process may create an identity and initiate required account and access actions. For a Mover, changed attributes can trigger access evaluation. For a Leaver, the process should support timely access removal or account disablement according to policy.",
      "Before enabling a rule, confirm its trigger, conditions, affected objects, execution order and expected result. Test positive, negative and boundary cases in a non-production environment, and review logs to verify the outcome."
    ]
  },
  {
    category: "SAVIYNT / ANALYTICS",
    title: "Using Saviynt analytics for access visibility",
    excerpt: "How reports can help teams understand identities, accounts, entitlements and governance activity.",
    paragraphs: [
      "Analytics in an IGA platform helps administrators and governance teams turn identity and access data into information they can review and act on.",
      "Reports can be designed around questions such as which users have a particular entitlement, which accounts are inactive, what access is assigned to an application, or which certification items remain pending.",
      "A typical report setup involves defining the business question, selecting the relevant data source or query, choosing the fields and filters, validating the result set and making the report available to the intended audience.",
      "Good reports are accurate, scoped to the audience and useful for a defined operational or audit purpose. Avoid exposing unnecessary personal data, and validate totals and sample records before relying on a report.",
      "Scheduling, delivery and permissions depend on the platform configuration. Always check who can run or view a report and whether the underlying data is current."
    ]
  },
  {
    category: "SAVIYNT / ACCESS REQUESTS",
    title: "Access Request System: request-to-fulfilment flow",
    excerpt: "Follow a governed access request from catalogue selection through approval, provisioning and verification.",
    paragraphs: [
      "An access request is a governed way to ask for an application, role or entitlement. A request catalogue should present clear names, descriptions, eligibility and ownership.",
      "A typical flow validates the request, evaluates policy, routes approval to configured owners, and sends approved changes to the target application.",
      "Approval is not the same as successful fulfilment. Provisioning performs the target change, while reconciliation helps verify the resulting account or entitlement state.",
      "For troubleshooting, check request status, approval history, policy evaluation, provisioning task details, connector response and the next reconciliation result.",
      "Practice by drawing a request flow for a fictional finance role. Include requester, manager, application owner, SoD check, target operation and failure handling."
    ]
  },
  {
    category: "SAVIYNT / IDENTITY WAREHOUSE",
    title: "Identity Warehouse: how identity and account data fit together",
    excerpt: "Understand the relationship between trusted identity sources, imported accounts and access data.",
    paragraphs: [
      "An identity warehouse brings identity information and connected application access into a place where governance processes can evaluate it.",
      "A trusted source may provide employee attributes such as employee ID, department, manager and employment status. Connected applications provide account and entitlement information.",
      "Correlation links imported accounts to identities. Incorrect correlation can lead to incomplete access visibility, incorrect reviews or unsafe provisioning decisions.",
      "When investigating missing data, check source connectivity, import scope, attribute mapping, unique identifiers, job results and correlation rules.",
      "Use fictional records to practise mapping a trusted source identity to an Active Directory account and a JDBC application account."
    ]
  },
  {
    category: "SAVIYNT / APPLICATION ONBOARDING",
    title: "Application onboarding: JDBC and Web Services concepts",
    excerpt: "Compare database-based and API-based integration considerations when connecting target applications.",
    paragraphs: [
      "Application onboarding connects a target system to an IGA platform so identity, account and entitlement data can be governed.",
      "A JDBC integration commonly reads or updates relational database records through a driver, connection URL, schema mapping and controlled SQL operations.",
      "A Web Services integration communicates through API endpoints, HTTP methods, authentication, headers, request and response payloads, pagination and error handling.",
      "For either approach, confirm ownership, service-account permissions, unique account keys, attribute mappings, entitlement relationships and supported create, update or disable operations.",
      "Test connectivity, import, correlation and provisioning separately in a non-production environment. Record expected results and safe rollback steps."
    ]
  },
  {
    category: "SAVIYNT / ANALYTICS",
    title: "Analytics and reporting: ask a useful access question",
    excerpt: "Turn identity and entitlement data into reports that support operations and governance.",
    paragraphs: [
      "A useful analytics report begins with a question, such as which users hold a sensitive entitlement, which accounts are inactive or which reviews are overdue.",
      "Define the audience, data scope, fields, filters and expected output before building the report. Validate sample records and totals against a known source.",
      "Reports can support operations, audit preparation and access governance, but a report alone does not remediate access or prove that a target system has changed.",
      "Apply least-privilege access to reports and avoid exposing personal data that the audience does not need.",
      "Practice by defining a report for all fictional users who hold a privileged group, including the business question, columns, filters and report owner."
    ]
  },
  {
    category: "SAVIYNT / GOVERNANCE",
    title: "Roles and RBAC fundamentals",
    excerpt: "Learn how role-based access control can simplify access assignment and review.",
    paragraphs: [
      "Role-Based Access Control (RBAC) groups permissions around job responsibilities or business functions. Users receive access through assigned roles rather than through unrelated individual permissions.",
      "A business role may represent a job function, while an IT or application role may group technical entitlements. Exact role models vary by organisation and platform.",
      "Good role design needs an owner, clear description, membership criteria, entitlement mapping, approval process and periodic review.",
      "Poorly designed roles can accumulate excessive access or become difficult to maintain when job responsibilities change.",
      "Practice by defining a fictional Finance Analyst role with a business owner, eligibility criteria, mapped access and a review schedule."
    ]
  },
  {
    category: "SAVIYNT / TROUBLESHOOTING",
    title: "A repeatable checklist for import and provisioning failures",
    excerpt: "Use evidence from jobs, mappings and connector responses to narrow down integration issues.",
    paragraphs: [
      "Start by identifying the exact object and operation: identity import, account aggregation, entitlement import or provisioning.",
      "Check whether the job ran, whether the source was reachable, whether credentials are valid and whether filters returned the expected records.",
      "For imported records, validate schema fields, data types, unique identifiers and correlation. For provisioning, inspect the request, approval state, connector task and target response.",
      "Separate a platform-side failure from a target-system rejection. Record timestamps, safe sample identifiers and error messages without exposing secrets or unnecessary personal data.",
      "After a fix, rerun a controlled test and verify the target state through an independent read or reconciliation."
    ]
  },
  {
    category: "JAVA / JDBC",
    title: "JDBC troubleshooting from a Java developer's perspective",
    excerpt: "Review connection, query, resource and transaction issues in database integrations.",
    paragraphs: [
      "JDBC allows Java applications to communicate with relational databases through a driver and standard interfaces.",
      "Common connection problems include an incorrect URL, unavailable host or port, driver mismatch, TLS configuration and invalid credentials.",
      "Query problems may come from incorrect table or column names, parameter types, permissions, constraints or unexpected null values.",
      "Use PreparedStatement for parameter values and try-with-resources to close Connection, Statement and ResultSet objects safely.",
      "When investigating an error, capture the exception type and safe diagnostic context. Never print passwords, tokens or sensitive records into logs."
    ]
  },
  {
    category: "IAM / INTERVIEW PREPARATION",
    title: "How to explain an IAM integration scenario in an interview",
    excerpt: "Structure your answer around source, mapping, correlation, governance, provisioning and verification.",
    paragraphs: [
      "Start with the business purpose: which application is being connected and why the organisation needs identity and access visibility.",
      "Explain the source and connector type, then describe connectivity, authentication, schema or API mapping and the unique account identifier.",
      "Describe how identities and accounts are correlated, how entitlements are imported and how requests or lifecycle events are governed.",
      "Finish with provisioning operations, reconciliation, monitoring, error handling and evidence. Be clear about what you personally practised versus what you understand conceptually.",
      "A strong interview answer is structured, honest and specific. Use a fictional or lab example and explain how you tested the result."
    ]
  },
  {
    category: "ACCESS GOVERNANCE",
    title: "Preventive and detective SoD controls",
    excerpt: "How segregation-of-duties checks can help reduce conflicting access.",
    paragraphs: [
      "Segregation of Duties (SoD) is the practice of separating responsibilities so that one person does not receive an incompatible combination of access.",
      "A preventive control checks for conflicts before access is granted. For example, a request may be blocked or sent for additional approval when it would create a defined conflict.",
      "A detective control identifies conflicts that already exist. Access reviews, reports and remediation workflows can help owners investigate and resolve them.",
      "A useful SoD setup needs clearly defined rules, business owners, risk levels, exception handling and a documented mitigation process. The exact configuration depends on the platform and organization."
    ]
  }
];

// Examples train a small, local intent classifier. Questions and notes never leave the browser.
const guides = [
  {
    tags: ["IAM", "JML"],
    questions: ["What happens when someone leaves the company?", "How do you onboard a new employee?", "How should a transfer change a person's permissions?"],
    format: "Lifecycle event · illustrative JSON",
    snippet: '{ "event": "mover", "previousDepartment": "Sales", "department": "Finance" }'
  },
  {
    tags: ["Saviynt", "IGA", "IAM"],
    questions: ["What is the difference between a person, login and permission?", "Can one identity have several accounts?", "What does entitlement mean?"],
    format: "Identity model · illustrative JSON",
    snippet: '{ "identity": "employee-104", "account": "finance-104", "entitlements": ["read-ledger"] }'
  },
  {
    tags: ["JDBC", "Integration"],
    questions: ["How do I connect an application database for the first time?", "How does a relational target get onboarded?", "What columns identify database accounts?"],
    format: "Account import · sample SQL",
    snippet: "SELECT account_id, employee_id, status\nFROM application_accounts;"
  },
  {
    tags: ["Saviynt", "JML", "Rules"],
    questions: ["Which rule gives a new hire birthright access?", "What triggers a rule when department changes?", "How do user update rules work?"],
    format: "Rule input · illustrative JSON",
    snippet: '{ "trigger": "departmentChanged", "action": "reviewAccess", "identity": "employee-104" }'
  },
  {
    tags: ["Saviynt", "Analytics"],
    questions: ["How can I find active logins belonging to inactive people?", "How can I see orphaned accounts?", "Which report identifies risky access?"],
    format: "Access visibility · sample SQL",
    snippet: "SELECT a.account_id FROM accounts a\nJOIN identities i ON i.id = a.identity_id\nWHERE a.active = 1 AND i.active = 0;"
  },
  {
    tags: ["Saviynt", "ARS", "Approvals"],
    questions: ["What happens after someone requests access?", "Who approves a permission request?", "Where does an approved request go next?"],
    format: "Request state · illustrative JSON",
    snippet: '{ "request": "REQ-104", "approval": "approved", "provisioning": "queued" }'
  },
  {
    tags: ["Saviynt", "IGA", "Imports"],
    questions: ["How are imported accounts correlated to people?", "Where is identity data stored?", "How does the identity warehouse link records?"],
    format: "Correlation mapping · illustrative JSON",
    snippet: '{ "identityKey": "employeeId", "accountKey": "ownerEmployeeId" }'
  },
  {
    tags: ["Saviynt", "JDBC", "REST"],
    questions: ["Should I use JDBC or a web service connector?", "What fields should an API connector map?", "How do REST applications and database integrations differ?"],
    format: "Connector mapping · illustrative JSON",
    snippet: '{ "sourceField": "userId", "targetAttribute": "accountId", "type": "string" }'
  },
  {
    tags: ["Saviynt", "Analytics", "SQL"],
    questions: ["How should I design an access report?", "How do I choose metrics for a dashboard?", "Who should act on a report finding?"],
    format: "Report question · illustrative JSON",
    snippet: '{ "question": "Which accounts have no owner?", "groupBy": "application", "owner": "applicationOwner" }'
  },
  {
    tags: ["Saviynt", "RBAC", "Roles"],
    questions: ["How do roles group permissions?", "What is role based access control?", "How do enterprise and application roles differ?"],
    format: "Role assignment · illustrative JSON",
    snippet: '{ "role": "invoice-reader", "entitlements": ["invoices.read"], "owner": "finance" }'
  },
  {
    tags: ["Saviynt", "JML", "Troubleshooting"],
    questions: ["Why did provisioning fail after approval?", "Where can I troubleshoot a failed import job?", "An access request succeeded but the account is missing"],
    format: "Task correlation · illustrative JSON",
    snippet: '{ "requestId": "REQ-104", "taskId": "TASK-82", "target": "directory", "state": "failed" }'
  },
  {
    tags: ["Java", "JDBC", "SQL"],
    questions: ["Why is my Java database connection failing?", "How can I debug a JDBC driver error?", "What do SQLState and vendor codes tell me?"],
    format: "Connection check · Java",
    snippet: 'try (Connection db = dataSource.getConnection()) {\n    boolean reachable = db.isValid(5);\n}'
  },
  {
    tags: ["IAM", "InterviewPrep"],
    questions: ["How do I prepare for an IAM interview?", "How can I explain an integration scenario to a recruiter?", "How should I structure my technical answer?"],
    format: "Practice prompt · outline",
    snippet: "Source → Mapping → Correlation → Provisioning\nVerification: What evidence confirms the outcome?"
  },
  {
    tags: ["Saviynt", "SoD", "Controls"],
    questions: ["How do I prevent conflicting permissions?", "Can a person both create and approve a payment?", "What is the difference between preventive and detective controls?"],
    format: "Conflict policy · illustrative JSON",
    snippet: '{ "conflict": ["payment.create", "payment.approve"], "reviewer": "controlOwner" }'
  }
];

export const notes = originals.map((original, id) => ({
  ...original, ...guides[id], id,
  minutes: Math.max(1, Math.ceil(original.paragraphs.join(" ").split(/\s+/).length / 200))
}));

const ignore = new Set("a an the to of or in and for on i how what why can should do does did are is it my as at after before we would me about which have from with when happens someone person".split(" "));
const lifecycleTerms = new Map([
  ['offboarding','leaver'], ['joiners','joiner'], ['movers','mover'], ['leavers','leaver']
]);
function terms(value) {
  return value.toLowerCase().match(/[a-z0-9]+/g)?.filter(word => !ignore.has(word)).map(word => lifecycleTerms.get(word) || word) || [];
}
const vocabulary = new Set();
const models = notes.map(note => {
  const counts = new Map();
  const words = terms([note.title, note.excerpt, ...note.tags, ...note.questions].join(" "));
  for (const word of words) {
    vocabulary.add(word);
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  const headline = [note.title, note.category, ...note.tags].join(" ").toLowerCase();
  const body = [note.excerpt, ...note.paragraphs, note.format, note.snippet].join(" ").toLowerCase();
  return { counts, size: words.length, headline, body,
    titleTerms: new Set(terms(headline)), bodyTerms: new Set(terms(body)) };
});

export function searchNotes(query = "") {
  const tags = [...query.matchAll(/#([\w-]+)/g)].map(match => match[1].toLowerCase());
  const candidates = notes.filter(note => tags.every(tag => note.tags.some(t => t.toLowerCase() === tag)));
  const plain = query.replace(/#[\w-]+/g, "").trim().toLowerCase();
  if (!plain) return candidates;
  const words = [...new Set(terms(plain))];
  const question = plain.replace(/[?.!]+$/, "");
  const known = words.filter(word => vocabulary.has(word));
  // Equal-prior multinomial Naive Bayes scores combine with direct text hits.
  return candidates.map(note => {
    const { counts, size, headline, body, titleTerms, bodyTerms } = models[note.id];
    const matches = (word, text, tokens) => word.length <= 3 ? tokens.has(word) : text.includes(word);
    const hasEvidence = words.some(word => counts.has(word) || matches(word, headline, titleTerms) || matches(word, body, bodyTerms));
    const intent = known.reduce((score, word) => score + Math.log((1 + (counts.get(word) || 0)) / (size + vocabulary.size)), 0);
    const direct = words.reduce((score, word) => score + (matches(word, headline, titleTerms) ? 2 : 0) + (matches(word, body, bodyTerms) ? 0.4 : 0), 0);
    const exact = note.questions.some(q => q.toLowerCase().replace(/[?.!]+$/, "") === question);
    return {note, exact, score: intent + direct + (headline.includes(plain) ? 4 : 0), hasEvidence};
  }).filter(row => row.hasEvidence).sort((a, b) => Number(b.exact) - Number(a.exact) || b.score - a.score || a.note.id - b.note.id).map(row => row.note);
}
