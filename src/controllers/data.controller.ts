import dataService from "../services/data.service";
import Result from "../models/Results";
class dataController {
async getUserData(userId: string) {
    const res = new Result();
    try {
      const data = await dataService.getUserData(userId);
      res.status = 200;
      res.data = data;
    } catch (error: any) {
      console.error(`Error in syncTrades: ${error}`);
      res.status = error.status;
      res.message = error.message;
    }
    return res;
  }
}
export default new dataController();