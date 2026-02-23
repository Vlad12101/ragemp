const { updateUserFinancialData, updateUserCoreStats } = require('../database/userRepository');

function setupPlayerExtensions() {
  if (mp.Player.prototype.addMoney) return;

  mp.Player.prototype.addMoney = function addMoney(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const current = this.getVariable('money') || 0;
    this.setVariable('money', current + amount);
  };

  mp.Player.prototype.removeMoney = function removeMoney(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const current = this.getVariable('money') || 0;
    if (current < amount) return false;
    this.setVariable('money', current - amount);
    return true;
  };

  mp.Player.prototype.save = async function save() {
    const userId = this.getVariable('userId');
    if (!userId) return;

    await updateUserFinancialData(userId, this.getVariable('money') || 0);
    await updateUserCoreStats(
      userId,
      this.getVariable('level') || 1,
      this.getVariable('experience') || 0,
      this.getVariable('job') || 'Unemployed',
    );
  };
}

module.exports = { setupPlayerExtensions };
