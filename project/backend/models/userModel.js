const EMPTY_USER = {
  name: '',
  age: '',
  gender: '',
  maritalStatus: '',
  dependents: 0,
  occupation: '',
  income: '',
  expenses: '',
  savings: '',
  existingInvestments: '',
  riskAppetite: '',
  investmentExperience: 'beginner',
  shortTermGoals: '',
  longTermGoals: '',
  retirementPlanning: false,
  customGoal: '',
  goals: [],
  taxBracket: ''
};

function normalizeUserPayload(payload = {}) {
  return {
    ...EMPTY_USER,
    ...payload,
    goals: Array.isArray(payload.goals) ? payload.goals : []
  };
}

module.exports = {
  EMPTY_USER,
  normalizeUserPayload
};
