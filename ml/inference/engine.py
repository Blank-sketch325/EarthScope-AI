from typing import Dict, Any
from .base_model import BaseRiskModel

class RiskEngine:
    def __init__(self):
        self._models: Dict[str, BaseRiskModel] = {}

    def register_model(self, hazard_name: str, model: BaseRiskModel):
        """
        Registers a pluggable hazard model with the engine.
        """
        self._models[hazard_name.lower()] = model
        print(f"[Risk Engine] Registered model for hazard: {model.hazard_name}")

    def predict(self, hazard_name: str, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes prediction for the specified registered hazard.
        """
        model = self._models.get(hazard_name.lower())
        if not model:
            raise ValueError(f"No risk model registered for hazard: {hazard_name}")
        return model.predict(input_data)

    def predict_batch(self, hazard_name: str, batch_data: list) -> list:
        """
        Executes batch predictions for the specified registered hazard.
        """
        model = self._models.get(hazard_name.lower())
        if not model:
            raise ValueError(f"No risk model registered for hazard: {hazard_name}")
        if hasattr(model, "predict_batch"):
            return model.predict_batch(batch_data)
        return [model.predict(item) for item in batch_data]

# Global singleton instance for the application
engine = RiskEngine()
