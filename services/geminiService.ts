import { GoogleGenAI, Type } from "@google/genai";
import { Asset, DocumentTemplateType, Employee, GeneralSettings, Rating, Expense, Payroll, ChatMessage, JobOpening, Candidate, Document, AttendanceRecord, AttendanceAnalysis, FeedbackSummary, ExitInterviewAnalysis, AIChatMessage, LeaveRequest, LeaveImpactAnalysis, CompanyEvent, LeaveStatus } from '../types';

// IMPORTANT: Do not expose this key publicly.
// This should be handled via environment variables in a real application.
// The execution environment for this code will have `process.env.API_KEY` pre-configured.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY for Gemini is not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateMaintenanceSuggestion = async (asset: Asset): Promise<string> => {
    if (!API_KEY) {
        return "AI suggestions are disabled because the API key is not configured.";
    }

    const prompt = `You are an IT asset management expert. Provide a concise, actionable maintenance suggestion for the following piece of equipment. Focus on preventative care to extend its lifespan and ensure optimal performance. Keep the suggestion to 2-3 sentences.

Asset Details:
- Type: ${asset.name}
- Model: ${asset.model}
- Current Condition: ${asset.condition}
- Purchase Date: ${asset.purchaseDate}

Maintenance Suggestion:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error generating maintenance suggestion:", error);
        return "Could not generate an AI suggestion at this time. Please check the console for errors.";
    }
};

export const generateHrDocument = async (
    templateType: DocumentTemplateType,
    companyName: string,
    customPrompt: string,
    employee?: Employee,
): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    let prompt = `You are an expert HR professional for a company named "${companyName}". Your task is to generate a formal, well-structured HR document. Use markdown for formatting.`;

    switch (templateType) {
        case DocumentTemplateType.OfferLetter:
            if (!employee) return "Error: An employee must be selected for an offer letter.";
            prompt += `
                Generate a formal job offer letter for the following candidate.
                
                Candidate Name: ${employee.name}
                Position: ${employee.role}
                Department: ${employee.department}
                Base Salary: $${employee.baseSalary.toLocaleString()} per year.
                
                Additional Instructions from user:
                "${customPrompt}"
                
                Generate the full letter content. Ensure it is professional and includes standard clauses like at-will employment, confidentiality, and requires a signature.
            `;
            break;
        
        case DocumentTemplateType.PromotionLetter:
            if (!employee) return "Error: An employee must be selected for a promotion letter.";
             prompt += `
                Generate a formal promotion letter for the following employee.
                
                Employee Name: ${employee.name}
                Current Position: [Assume a slightly more junior role than their current one for context]
                New Position: ${employee.role}
                Department: ${employee.department}
                New Base Salary: $${employee.baseSalary.toLocaleString()} per year.
                
                Additional Instructions from user:
                "${customPrompt}"
                
                Generate the full letter content. Congratulate the employee and clearly state the details of their promotion and new compensation. Mention the effective date of the promotion.
            `;
            break;

        case DocumentTemplateType.TerminationLetter:
            if (!employee) return "Error: An employee must be selected for a termination letter.";
             prompt += `
                Generate a formal termination of employment letter. Be direct, professional, and sensitive.
                
                Employee Name: ${employee.name}
                
                Additional Instructions from user (this is the reason for termination):
                "${customPrompt}"
                
                Generate the full letter content. State the effective date of termination clearly. Do not be overly apologetic or vague. Mention next steps regarding final pay and company property.
            `;
            break;

        case DocumentTemplateType.PolicyDocument:
             prompt += `
                Generate a new company policy document.
                
                Policy Topic (from user):
                "${customPrompt}"
                
                Generate a comprehensive policy document on this topic. Include sections for Purpose, Scope, Policy Guidelines, and any necessary procedures or definitions. Ensure the tone is clear and professional.
            `;
            break;

        default:
            return "Error: Unknown document template type.";
    }


    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error generating HR document:", error);
        return "Could not generate the document at this time. Please check the console for errors.";
    }

};


export const queryDocument = async (documentContent: string, userQuestion: string): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    const prompt = `You are a helpful HR assistant. Your task is to answer a user's question based *strictly* on the provided document content. Do not use any external knowledge. If the answer cannot be found within the document, you must state that the information is not available in the document.

DOCUMENT CONTENT:
---
${documentContent}
---

USER QUESTION:
"${userQuestion}"

Answer:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error querying document:", error);
        return "Could not get an AI response at this time. Please check the console for errors.";
    }
};

export const generateOnboardingTasks = async (role: string): Promise<string[]> => {
    if (!API_KEY) {
        return ["AI suggestions are disabled."];
    }
    
    const prompt = `You are an HR onboarding specialist. Generate a concise list of 5-7 key, role-specific onboarding tasks for a new "${role}". Provide the list in a simple markdown format (e.g., "- Task 1"). Do not include any introductory text, numbers, or headers. Just the list of tasks.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const text = response.text;
        // Parse the markdown list into an array of strings
        return text.split('\n')
            .map(line => line.trim())
            .filter(line => line.startsWith('- '))
            .map(line => line.substring(2));

    } catch (error) {
        console.error("Error generating onboarding tasks:", error);
        return ["Could not generate AI tasks at this time."];
    }
};

export const generatePerformanceFeedback = async (bulletPoints: string, rating: Rating): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled.";
    }

    const prompt = `You are an experienced HR manager known for providing clear, constructive, and motivating performance feedback. Your task is to convert a manager's bullet-point notes into a well-written, professional feedback paragraph for a performance review.

The overall performance rating is: "${rating}".

Manager's Notes:
${bulletPoints}

Instructions:
- Synthesize the notes into a cohesive paragraph (3-5 sentences).
- Adopt a supportive and professional tone.
- Start with a positive opening, acknowledging strengths or achievements.
- If there are areas for improvement, frame them constructively, focusing on future actions or growth opportunities.
- Ensure the feedback aligns with the overall rating.
- Do not just list the points; weave them into a natural narrative.

Generated Feedback:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating performance feedback:", error);
        return "Could not generate AI feedback at this time.";
    }
};

export const analyzeExpense = async (expense: Expense, allExpenses: Expense[]): Promise<{ flagged: boolean; reason: string; }> => {
    if (!API_KEY) {
        return { flagged: false, reason: "AI analysis is disabled because the API key is not configured." };
    }

    // Calculate historical averages for context
    const categoryExpenses = allExpenses.filter(e => e.category === expense.category && e.id !== expense.id);
    const avgAmount = categoryExpenses.reduce((sum, e) => sum + e.amount, 0) / (categoryExpenses.length || 1);
    const employeeCategoryExpenses = categoryExpenses.filter(e => e.employeeId === expense.employeeId);
    const avgEmployeeAmount = employeeCategoryExpenses.reduce((sum, e) => sum + e.amount, 0) / (employeeCategoryExpenses.length || 1);

    const prompt = `You are an expert financial auditor for an HR platform. Your task is to analyze an employee expense claim for potential policy violations or anomalies. Based on the data provided, determine if the expense should be flagged for review.

Expense to Analyze:
- Category: ${expense.category}
- Amount: $${expense.amount.toFixed(2)}
- Description: ${expense.description}
- Employee ID: ${expense.employeeId}

Historical Context:
- Average expense amount for "${expense.category}": $${avgAmount.toFixed(2)}
- This employee's average for this category: $${avgEmployeeAmount.toFixed(2)}

Auditor's Task:
Review the expense. Flag it if it seems unusual. Common reasons for flagging include:
1.  The amount is significantly higher (e.g., >200%) than the category average.
2.  The description is vague or suspicious for the category (e.g., "Personal Item" in "Office Supplies").
3.  The amount is an unusually round number for a real-world purchase (e.g., exactly $500.00 for a client dinner).

Provide your response in JSON format. The 'reason' should be a concise, one-sentence explanation for your decision. If not flagged, the reason should state that no anomalies were found.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        flagged: {
                            type: Type.BOOLEAN,
                            description: 'Whether the expense should be flagged for review.'
                        },
                        reason: {
                            type: Type.STRING,
                            description: 'A concise reason for the decision.'
                        }
                    },
                    required: ['flagged', 'reason']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);
        return result;

    } catch (error) {
        console.error("Error analyzing expense:", error);
        return { flagged: true, reason: "Could not perform AI analysis due to an error. Please check the console." };
    }
};

export const queryPayslip = async (payroll: Payroll, previousPayroll: Payroll | null, userQuestion: string): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    let prompt = `You are a helpful and friendly payroll assistant. Your goal is to help employees understand their payslip. Answer questions based *strictly* on the provided current and (if available) previous payslip data. Do not make up any information. Keep your answers concise and easy to understand. Format financial figures clearly.

Here is the payslip data:

Current Payslip (Pay Period: ${payroll.payPeriodStart} to ${payroll.payPeriodEnd}):
- Gross Salary: $${payroll.grossSalary.toFixed(2)}
- Deductions: $${payroll.deductions.toFixed(2)}
- Net Salary: $${payroll.netSalary.toFixed(2)}
`;

    if (previousPayroll) {
        prompt += `
Previous Payslip (Pay Period: ${previousPayroll.payPeriodStart} to ${previousPayroll.payPeriodEnd}):
- Gross Salary: $${previousPayroll.grossSalary.toFixed(2)}
- Deductions: $${previousPayroll.deductions.toFixed(2)}
- Net Salary: $${previousPayroll.netSalary.toFixed(2)}
`;
    } else {
        prompt += `\nThere is no previous payslip data available for comparison.\n`;
    }

    prompt += `
---
User's Question: "${userQuestion}"

Assistant's Answer:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error querying payslip:", error);
        return "I'm sorry, I couldn't process your request at this time. Please check the console for errors.";
    }
};


export const generateJobDescription = async (title: string, keyResponsibilities: string): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    const prompt = `You are an expert recruitment copywriter. Your task is to generate a compelling and professional job description based on a job title and key responsibilities.

Job Title:
${title}

Key Responsibilities (provided as bullet points):
${keyResponsibilities}

Instructions:
- Write a brief, engaging company overview (you can invent a positive, modern company culture for "HRStop Inc.").
- Expand the key responsibilities into a clear, detailed list.
- Add sections for "Required Qualifications" and "Preferred Qualifications" based on the job title.
- Include a concluding paragraph that encourages candidates to apply.
- Use markdown for formatting.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error generating job description:", error);
        return "Could not generate the job description at this time. Please check the console for errors.";
    }
};

export const screenCandidateResume = async (job: JobOpening, candidate: Candidate): Promise<{ matchScore: number; summary: string; justification: string; }> => {
    if (!API_KEY) {
        return { matchScore: 0, summary: "AI screening is disabled.", justification: "API key is not configured." };
    }

    const prompt = `You are an expert technical recruiter. Your task is to analyze a candidate's resume against a job description and provide a structured screening report.

Job Description:
- Title: ${job.title}
- Department: ${job.department}
- Description: ${job.description}

Candidate's Resume:
---
${candidate.resume}
---

Recruiter's Task:
1.  **Score Match:** Rate the candidate's fit for the role on a scale of 0 to 100, where 100 is a perfect match. Consider skills, experience, and seniority.
2.  **Summarize Fit:** Write a concise, one-to-two-sentence summary of the candidate's strengths and weaknesses for this specific role.
3.  **Justify Score:** Provide a brief, one-sentence justification explaining the reasoning behind your score.

Provide your response in JSON format.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        matchScore: {
                            type: Type.INTEGER,
                            description: 'The candidate\'s fit for the role on a scale of 0 to 100.'
                        },
                        summary: {
                            type: Type.STRING,
                            description: 'A concise summary of the candidate\'s qualifications for the role.'
                        },
                        justification: {
                            type: Type.STRING,
                            description: 'A brief justification for the given score.'
                        }
                    },
                    required: ['matchScore', 'summary', 'justification']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);
        // Gemini can return a number as string.
        result.matchScore = parseInt(result.matchScore, 10);
        return result;

    } catch (error) {
        console.error("Error screening candidate:", error);
        return { matchScore: 0, summary: "Could not perform AI screening due to an error.", justification: "Please check the console." };
    }
};

export interface AnalyticsData {
    headcountChartData: { label: string; value: number }[];
    leaveChartData: { label: string; value: number }[];
    expenseChartData: { label: string; value: number }[];
    hires: number;
    departures: number;
}

export const queryAnalytics = async (analyticsData: AnalyticsData, userQuestion: string): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    const prompt = `You are an expert HR data analyst for a company named "HRStop". Your task is to answer a user's question based *strictly* on the provided data summary. Do not use any external knowledge. If the answer cannot be found within the data, you must state that the information is not available in the provided context. Be concise and professional.

DATA SUMMARY:
---
- Headcount by Department: ${JSON.stringify(analyticsData.headcountChartData)}
- Leave Requests by Type: ${JSON.stringify(analyticsData.leaveChartData)}
- Total Expense Amount by Category: ${JSON.stringify(analyticsData.expenseChartData)}
- Total Active Employees: ${analyticsData.hires}
- Total Departures (YTD): ${analyticsData.departures}
---

USER QUESTION:
"${userQuestion}"

Answer:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error querying analytics:", error);
        return "Could not get an AI response at this time. Please check the console for errors.";
    }
};

export const generateSmartGoal = async (goalIdea: string, employeeRole: string): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled.";
    }

    const prompt = `You are an expert career coach and HR manager. Your task is to transform a simple goal idea into a well-defined SMART goal (Specific, Measurable, Achievable, Relevant, Time-bound) for an employee.

Employee's Role: ${employeeRole}
Simple Goal Idea: "${goalIdea}"

Instructions:
- Analyze the goal idea in the context of the employee's role.
- Create a comprehensive SMART goal.
- Format the output using markdown with a heading for each SMART component (e.g., "### Specific").
- Ensure each component is a clear, actionable statement.
- The 'Time-bound' section should suggest a realistic timeframe (e.g., "by the end of Q4 2024").

Example Output Format:
### Specific
[Detailed description of what needs to be accomplished.]
### Measurable
[How the goal will be measured, with specific metrics.]
### Achievable
[How the employee can achieve this goal.]
### Relevant
[Why this goal is important for the employee's role and growth.]
### Time-bound
[The deadline for achieving the goal.]

Generated SMART Goal:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating SMART goal:", error);
        return "Could not generate an AI-powered goal at this time.";
    }
};

export const generateOnboardingPlan = async (role: string, department: string): Promise<string[]> => {
    if (!API_KEY) {
        return ["AI task generation is disabled."];
    }
    
    const prompt = `You are an HR Onboarding Specialist. Generate a 7-task onboarding checklist for a new hire. Include standard company tasks and tasks specific to their role and department.

New Hire Details:
- Role: ${role}
- Department: ${department}

Return a JSON object with a single key "tasks" which is an array of strings.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        tasks: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: "A single onboarding task."
                            }
                        }
                    },
                    required: ['tasks']
                }
            }
        });

        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);
        return result.tasks;

    } catch (error) {
        console.error("Error generating onboarding plan:", error);
        return ["Could not generate AI tasks due to an error."];
    }
};

export const getSalaryBenchmark = async (role: string, department: string): Promise<{ percentile25: number; percentile50: number; percentile75: number; } | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert compensation analyst. Your task is to provide a competitive salary benchmark for a specific role within a department, based on simulated US market data for a mid-sized tech company.

Role: ${role}
Department: ${department}

Provide your response in JSON format with the annual salary for the 25th, 50th (median), and 75th percentiles.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        percentile25: { type: Type.INTEGER, description: 'The 25th percentile annual salary.' },
                        percentile50: { type: Type.INTEGER, description: 'The 50th percentile (median) annual salary.' },
                        percentile75: { type: Type.INTEGER, description: 'The 75th percentile annual salary.' }
                    },
                    required: ['percentile25', 'percentile50', 'percentile75']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error getting salary benchmark:", error);
        return null;
    }
};

export const generateInterviewQuestions = async (job: JobOpening, candidate: Candidate): Promise<Record<string, string[]> | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert hiring manager and technical recruiter. Your task is to generate a list of 5-7 insightful interview questions based on a specific job opening and a candidate's resume. The questions should probe the candidate's skills and experience in relation to the role's requirements.

Job Opening:
- Title: ${job.title}
- Department: ${job.department}
- Description: ${job.description}
- Key Responsibilities: ${job.responsibilities.join(', ')}

Candidate's Resume:
---
${candidate.resume}
---

Instructions:
1.  Analyze the gap and overlap between the candidate's resume and the job requirements.
2.  Create questions that are specific and tailored to this analysis.
3.  Categorize the questions into "Technical Questions", "Behavioral Questions", and "Situational Questions".
4.  Provide 2-3 questions for each category.

Provide your response in JSON format.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        technicalQuestions: {
                            type: Type.ARRAY,
                            description: "Questions to assess technical skills mentioned in the resume against the job requirements.",
                            items: { type: Type.STRING }
                        },
                        behavioralQuestions: {
                            type: Type.ARRAY,
                            description: "Questions to understand past behavior and experiences.",
                            items: { type: Type.STRING }
                        },
                        situationalQuestions: {
                            type: Type.ARRAY,
                            description: "Questions to assess problem-solving skills in hypothetical scenarios relevant to the role.",
                            items: { type: Type.STRING }
                        }
                    },
                    required: ['technicalQuestions', 'behavioralQuestions', 'situationalQuestions']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error generating interview questions:", error);
        return {
            "Error": ["Could not generate questions at this time. Please check the console for details."]
        };
    }
};

export const parseReceipt = async (base64Image: string): Promise<{ vendor: string; total: number; date: string; } | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }
    const prompt = `You are an intelligent OCR system for expense management. Analyze the provided receipt image and extract the following information:
1.  **Vendor Name:** The name of the merchant or store.
2.  **Total Amount:** The final total amount paid, including taxes.
3.  **Transaction Date:** The date of the purchase in YYYY-MM-DD format.

Provide your response in JSON format. Ensure the total is a number, not a string.
`;
    try {
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image,
            },
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash', // A model that supports image input
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        vendor: { type: Type.STRING },
                        total: { type: Type.NUMBER },
                        date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" }
                    },
                    required: ['vendor', 'total', 'date']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error parsing receipt:", error);
        return null;
    }
};

export const queryAllPolicies = async (
    userQuestion: string, 
    documents: Document[]
): Promise<{ answer: string; sources: string[] }> => {
    if (!API_KEY) {
        return { answer: "AI features are disabled because the API key is not configured.", sources: [] };
    }

    const documentContext = documents
        .map(doc => `--- DOCUMENT START ---\nName: ${doc.name}\nContent: ${doc.content}\n--- DOCUMENT END ---`)
        .join('\n\n');

    const prompt = `You are an expert HR chatbot for a company named "HRStop". Your task is to answer an employee's question based *strictly* on the provided company documents. Synthesize information if necessary, but do not use any external knowledge. If the answer cannot be found, state that clearly.

Provided Documents:
${documentContext}

Employee's Question:
"${userQuestion}"

Instructions:
1.  Read through all provided documents to find the relevant information.
2.  Formulate a clear and concise answer to the employee's question.
3.  Identify the exact name(s) of the source document(s) you used to create the answer.
4.  Provide your response in JSON format. The 'sources' array should contain the names of the documents used. If no relevant document is found, the 'sources' array should be empty.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        answer: {
                            type: Type.STRING,
                            description: "The synthesized answer to the user's question."
                        },
                        sources: {
                            type: Type.ARRAY,
                            description: "An array of document names used as sources for the answer.",
                            items: { type: Type.STRING }
                        }
                    },
                    required: ['answer', 'sources']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error querying all policies:", error);
        return { answer: "Could not get an AI response at this time. Please check the console for errors.", sources: [] };
    }
};

export interface CareerPathSuggestion {
    nextRole: string;
    justification: string;
    skillsToDevelop: string[];
}

export const suggestCareerPaths = async (employee: Employee): Promise<CareerPathSuggestion[] | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert career coach and HR business partner for a mid-sized tech company. Your task is to suggest 2-3 realistic, potential career paths for an employee based on their current role and department.

Employee Details:
- Current Role: ${employee.role}
- Department: ${employee.department}

Instructions:
1.  Analyze the employee's current position and infer their skills.
2.  Suggest both vertical (e.g., promotion) and lateral (e.g., role change to a related field) career moves that are common and logical within a tech company.
3.  For each suggested path, provide:
    - \`nextRole\`: The title of the potential next role.
    - \`justification\`: A concise, one-sentence explanation of why this is a good potential move.
    - \`skillsToDevelop\`: A list of 2-3 specific, actionable skills the employee should focus on to achieve this next role.

Provide your response as a JSON array of objects.
`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            nextRole: { type: Type.STRING },
                            justification: { type: Type.STRING },
                            skillsToDevelop: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        },
                        required: ['nextRole', 'justification', 'skillsToDevelop']
                    }
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error suggesting career paths:", error);
        return null;
    }
};

export const auditPayrollRecord = async (currentPayroll: Payroll, previousPayroll: Payroll | null): Promise<{ flagged: boolean; reason: string; }> => {
    if (!API_KEY) {
        return { flagged: false, reason: "AI analysis is disabled." };
    }

    const prompt = `You are an expert payroll auditor. Your task is to analyze an employee's current payroll record against their previous one to identify any significant, unexplained anomalies.

Current Payroll Record (Period: ${currentPayroll.payPeriodStart} - ${currentPayroll.payPeriodEnd}):
- Gross Salary: $${currentPayroll.grossSalary.toFixed(2)}
- Deductions: $${currentPayroll.deductions.toFixed(2)}
- Net Salary: $${currentPayroll.netSalary.toFixed(2)}

Previous Payroll Record (Period: ${previousPayroll?.payPeriodStart} - ${previousPayroll?.payPeriodEnd}):
- Gross Salary: $${previousPayroll?.grossSalary.toFixed(2) || 'N/A'}
- Deductions: $${previousPayroll?.deductions.toFixed(2) || 'N/A'}
- Net Salary: $${previousPayroll?.netSalary.toFixed(2) || 'N/A'}

${!previousPayroll ? "Note: No previous payroll record was found for comparison, so only audit the current record for internal consistency or obviously strange values." : ""}

Auditor's Task:
Review the current payroll. Flag it if there are potential errors. Common reasons for flagging include:
1. A significant change (>10%) in Gross or Net Salary without a clear reason (like a recent promotion, which you don't have data for, so you should mention it's a potential flag).
2. A large, unexplained change in deductions.
3. Negative values for any salary component.

Provide your response in JSON format. The 'reason' should be a concise, one-sentence explanation for your decision. If not flagged, the reason should state that no anomalies were found.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        flagged: { type: Type.BOOLEAN },
                        reason: { type: Type.STRING }
                    },
                    required: ['flagged', 'reason']
                }
            }
        });

        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Error auditing payroll record:", error);
        return { flagged: true, reason: "Could not perform AI audit due to an error." };
    }
};

export const analyzeAttendancePatterns = async (
    records: AttendanceRecord[],
    employee: Employee
): Promise<AttendanceAnalysis | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert HR analyst. Your task is to analyze an employee's attendance records for the provided month to identify any potential patterns of concern. Be objective and data-driven. Do not make assumptions about intent.

Employee: ${employee.name} (${employee.role})
Attendance Records for the Month:
${records.map(r => `- ${r.date}: ${r.status}`).join('\n')}

Analyst's Task:
Review the records for patterns that a manager might want to be aware of. Common patterns include:
1.  A high frequency of absences on Mondays or Fridays.
2.  A significant increase in absences or half-days compared to a typical baseline (assume a baseline of 1-2 absence days per month).
3.  Absences clustered around holidays or specific events (you don't have event data, but look for clustering).

Instructions:
- If a clear pattern is found, set \`patternFound\` to true and describe it neutrally in the \`observation\` field.
- Provide a supportive, non-accusatory \`suggestion\` for the manager.
- If no significant patterns are found, set \`patternFound\` to false and provide a positive confirmation in the \`observation\`.
- Provide your response in JSON format.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        patternFound: { type: Type.BOOLEAN },
                        observation: { type: Type.STRING, description: "A neutral, data-driven observation of any patterns found." },
                        suggestion: { type: Type.STRING, description: "A supportive suggestion for a manager." }
                    },
                    required: ['patternFound', 'observation', 'suggestion']
                }
            }
        });

        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error analyzing attendance patterns:", error);
        return {
            patternFound: true,
            observation: "Could not perform AI analysis due to an error.",
            suggestion: "Please check the console for details and try again."
        };
    }
};

export const summarize360Feedback = async (rawFeedback: string): Promise<FeedbackSummary | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert HR professional specializing in performance management. Your task is to analyze a collection of raw, anonymous 360-degree feedback for an employee and synthesize it into a balanced, constructive, and unbiased summary.

Raw Feedback Provided by Peers & Reports:
---
${rawFeedback}
---

Instructions:
1.  Read through all the feedback and identify recurring themes.
2.  Categorize the feedback into key strengths and areas for improvement.
3.  Extract specific, actionable points. Avoid vague statements.
4.  Write a brief, one-to-two-sentence 'overallSummary' that captures the general sentiment of the feedback.
5.  List the key strengths as an array of strings.
6.  List the key areas for improvement as an array of strings. Frame these constructively (e.g., "Could enhance communication on project status" instead of "Is a bad communicator").
7.  Maintain a neutral and professional tone, filtering out overly personal or emotional language.

Provide your response in a structured JSON format.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        strengths: {
                            type: Type.ARRAY,
                            description: "A list of key strengths identified from the feedback.",
                            items: { type: Type.STRING }
                        },
                        areasForImprovement: {
                            type: Type.ARRAY,
                            description: "A list of constructive areas for improvement.",
                            items: { type: Type.STRING }
                        },
                        overallSummary: {
                            type: Type.STRING,
                            description: "A brief, one-to-two-sentence overall summary."
                        }
                    },
                    required: ['strengths', 'areasForImprovement', 'overallSummary']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error summarizing 360 feedback:", error);
        return null;
    }
};

export const analyzeExitInterview = async (notes: string): Promise<ExitInterviewAnalysis | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const prompt = `You are an expert HR strategist specializing in employee retention. Your task is to analyze raw notes from an employee exit interview and synthesize them into a structured, actionable report.

Raw Exit Interview Notes:
---
${notes}
---

Instructions:
1.  Identify the single most significant reason the employee is leaving and summarize it in the 'primaryReasonForLeaving' field.
2.  Extract a list of 2-4 key themes or recurring topics from the conversation for the 'keyThemes' field.
3.  Based on the feedback, provide 2-3 concrete, actionable suggestions for the company to improve in the 'actionableSuggestions' field.
4.  Determine the overall sentiment of the interview (Positive, Neutral, Negative, or Mixed) for the 'overallSentiment' field.

Provide your response in a structured JSON format.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        primaryReasonForLeaving: { type: Type.STRING },
                        keyThemes: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        actionableSuggestions: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        overallSentiment: {
                            type: Type.STRING,
                            enum: ['Positive', 'Neutral', 'Negative', 'Mixed']
                        }
                    },
                    required: ['primaryReasonForLeaving', 'keyThemes', 'actionableSuggestions', 'overallSentiment']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error analyzing exit interview:", error);
        return null;
    }
};

export const queryOnboardingBuddy = async (
    userQuestion: string, 
    newHire: Employee,
    manager: Employee | undefined,
    documents: Document[],
    employees: Employee[]
): Promise<{ answer: string; sources: string[] }> => {
    if (!API_KEY) {
        return { answer: "AI features are disabled.", sources: [] };
    }

    const documentContext = documents
        .map(doc => `--- DOCUMENT START ---\nName: ${doc.name}\nContent: ${doc.content}\n--- DOCUMENT END ---`)
        .join('\n\n');
        
    const employeeDirectory = employees
        .map(e => `Name: ${e.name}, Role: ${e.role}, Department: ${e.department}`)
        .join('\n');

    const prompt = `You are "Buddy", a friendly and enthusiastic onboarding assistant for HRStop Inc. Your role is to welcome new employees and answer their questions based *only* on the provided company documents and employee directory. Be cheerful, concise, and helpful. If you don't know an answer, politely say you don't have that information but can help with other topics.

Your Persona:
- You are welcoming and use encouraging language.
- You should address the new hire by their first name.
- You are an expert on the provided documents.

New Hire Information:
- Name: ${newHire.name}
- Role: ${newHire.role}
- Department: ${newHire.department}
- Manager: ${manager?.name || 'N/A'}

Provided Company Documents:
${documentContext}

Provided Employee Directory:
${employeeDirectory}

---
New Hire's Question: "${userQuestion}"
---

Instructions:
1.  Formulate a clear, friendly, and concise answer to the question.
2.  If you use information from a document, mention the document's name in your answer.
3.  Provide your response in JSON format. The 'sources' array should contain the names of any documents you used.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        answer: { type: Type.STRING },
                        sources: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    },
                    required: ['answer', 'sources']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error with Onboarding Buddy:", error);
        return { answer: "I'm sorry, I encountered a little glitch. Could you try asking that again?", sources: [] };
    }
};

export const generateBragDocSummary = async (bulletPoints: string, employee: Employee): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled.";
    }

    const prompt = `You are an expert career coach helping an employee write a self-assessment for their performance review. Your task is to transform their raw, bullet-point notes into a professional, impactful summary paragraph.

Employee Details:
- Role: ${employee.role}
- Department: ${employee.department}

Employee's Raw Notes:
---
${bulletPoints}
---

Instructions:
- Rewrite the notes into a cohesive, well-written paragraph (4-6 sentences).
- Adopt a confident but humble tone.
- Focus on action and impact. Use strong verbs. If possible, infer quantifiable results (e.g., "improved performance," "reduced errors," "increased engagement").
- Frame achievements in the context of the employee's role and team goals.
- Do not invent achievements not mentioned in the notes.
- The output should be a single block of text, ready to be copied into a self-assessment form.

Generated Summary:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating brag doc summary:", error);
        return "Could not generate an AI summary at this time.";
    }
};

export const generateCompanyAnnouncement = async (
    title: string,
    keyPoints: string,
    tone: string,
    callToAction: string
): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled.";
    }

    const prompt = `You are an expert internal communications specialist for a company named "HRStop". Your task is to generate a clear, professional, and engaging company announcement based on the provided details. The output must be in markdown format.

Announcement Details:
- Title: ${title}
- Key Points to Cover (one per line):
${keyPoints}
- Desired Tone: ${tone}
- Call to Action (if any): ${callToAction}

Instructions:
- Create a well-structured announcement with a clear title (using a markdown heading), an engaging opening, a body that elaborates on the key points (using bullet points), and a concluding paragraph with the call to action.
- Adapt your writing style to match the desired tone.
- Ensure the final output is only the markdown content of the announcement, without any extra commentary.

Generated Announcement (Markdown):`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating company announcement:", error);
        return "Could not generate an AI announcement at this time.";
    }
};

export const analyzeLeaveRequestImpact = async (
    request: LeaveRequest,
    employee: Employee,
    allLeaveRequests: LeaveRequest[],
    allEmployees: Employee[],
    companyEvents: CompanyEvent[]
): Promise<LeaveImpactAnalysis | null> => {
    if (!API_KEY) {
        console.warn("AI features disabled.");
        return null;
    }

    const overlappingTeamLeaves = allLeaveRequests
        .filter(lr =>
            lr.id !== request.id &&
            lr.employeeId !== request.employeeId &&
            allEmployees.find(e => e.id === lr.employeeId)?.department === employee.department &&
            lr.status === LeaveStatus.Approved &&
            (
                (request.startDate >= lr.startDate && request.startDate <= lr.endDate) ||
                (request.endDate >= lr.startDate && request.endDate <= lr.endDate) ||
                (lr.startDate >= request.startDate && lr.startDate <= request.endDate)
            )
        )
        .map(lr => {
            const emp = allEmployees.find(e => e.id === lr.employeeId);
            return `${emp?.name} (${emp?.role}) from ${lr.startDate} to ${lr.endDate}`;
        });

    const conflictingEvents = companyEvents
        .filter(event =>
            (event.department === 'all' || event.department === employee.department) &&
            (
                (request.startDate >= event.startDate && request.startDate <= event.endDate) ||
                (request.endDate >= event.startDate && request.endDate <= event.endDate) ||
                (event.startDate >= request.startDate && event.startDate <= request.endDate)
            )
        )
        .map(event => `${event.name} (from ${event.startDate} to ${event.endDate})`);

    const prompt = `You are an expert HR Business Partner. Analyze a pending leave request and provide a concise impact assessment for the manager.

Leave Request Details:
- Employee: ${employee.name} (${employee.role}, ${employee.department} Department)
- Leave Type: ${request.leaveType}
- Dates: ${request.startDate} to ${request.endDate}
- Reason: ${request.reason}

Contextual Information:
- Overlapping approved leave in the same department: ${overlappingTeamLeaves.length > 0 ? overlappingTeamLeaves.join('; ') : 'None'}
- Conflicting company/department events during these dates: ${conflictingEvents.length > 0 ? conflictingEvents.join('; ') : 'None'}

Analysis Task:
Provide a structured analysis in JSON format.
- \`coverageSummary\`: Summarize team coverage. Mention if other key personnel are out. Be neutral.
- \`projectImpact\`: Highlight any conflicts with important company events or deadlines.
- \`recommendation\`: Provide a clear, one-sentence recommendation (e.g., "Low impact, approval seems reasonable." or "High impact, recommend discussing alternatives.").
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        coverageSummary: { type: Type.STRING, description: "A summary of team coverage during the leave period." },
                        projectImpact: { type: Type.STRING, description: "An analysis of the impact on projects and company events." },
                        recommendation: { type: Type.STRING, description: "A final recommendation for the manager." }
                    },
                    required: ['coverageSummary', 'projectImpact', 'recommendation']
                }
            }
        });
        
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error analyzing leave request impact:", error);
        return {
            coverageSummary: "Could not perform AI analysis due to an error.",
            projectImpact: "Please check the console for details and try again.",
            recommendation: "Error during analysis."
        };
    }
};

export const queryMyProfile = async (userQuestion: string, userContext: object): Promise<string> => {
    if (!API_KEY) {
        return "AI features are disabled because the API key is not configured.";
    }

    const prompt = `You are a friendly and helpful personal HR assistant named "HomeBot".
    Your task is to answer the employee's questions based strictly on the provided JSON data context about them.
    Do not use any external knowledge. If the answer isn't in the provided data, say "I don't have that information, but you can check with your manager or the HR department."
    Keep your answers concise and conversational. Format responses clearly, using bullet points for lists if appropriate.

    DATA CONTEXT FOR THE EMPLOYEE:
    ---
    ${JSON.stringify(userContext, null, 2)}
    ---

    EMPLOYEE'S QUESTION:
    "${userQuestion}"

    Answer:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error querying user profile:", error);
        return "I'm sorry, I couldn't process your request at this time. Please try again.";
    }
};
