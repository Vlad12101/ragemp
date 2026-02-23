const { JOB_REWARDS } = require('../../core/constants');
const { chatError, chatSuccess, chatInfo } = require('../../core/chat');

const activeJobs = new Map();

function selectJob(player, jobName) {
  if (!JOB_REWARDS[jobName]) {
    chatError(player, 'Job invalid. Opțiuni: Miner, Fisherman, Delivery');
    return;
  }

  player.setVariable('job', jobName);
  chatSuccess(player, `Ai ales jobul ${jobName}. Folosește /startjob pentru a începe.`);
}

function startJob(player) {
  const job = player.getVariable('job') || 'Unemployed';
  if (job === 'Unemployed') {
    chatError(player, 'Nu ai un job. Folosește /job [Miner|Fisherman|Delivery].');
    return;
  }

  if (activeJobs.has(player.id)) {
    chatError(player, 'Ai deja un job activ.');
    return;
  }

  const startedAt = Date.now();
  activeJobs.set(player.id, { job, startedAt });
  chatInfo(player, `Ai început task-ul de ${job}. Folosește /stopjob când finalizezi.`);
}

function stopJob(player) {
  const active = activeJobs.get(player.id);
  if (!active) {
    chatError(player, 'Nu ai un task activ.');
    return;
  }

  activeJobs.delete(player.id);

  const reward = JOB_REWARDS[active.job];
  player.addMoney(reward.money);

  const currentExp = player.getVariable('experience') || 0;
  let currentLevel = player.getVariable('level') || 1;
  const newExp = currentExp + reward.experience;

  if (newExp >= currentLevel * 100) {
    currentLevel += 1;
    player.setVariable('level', currentLevel);
    player.setVariable('experience', 0);
    chatSuccess(player, `Level up! Ai ajuns la nivelul ${currentLevel}.`);
  } else {
    player.setVariable('experience', newExp);
  }

  chatSuccess(player, `Task finalizat: +$${reward.money} și +${reward.experience} XP.`);
}

module.exports = {
  selectJob,
  startJob,
  stopJob,
};
