from abc import ABC, abstractmethod
from typing import Dict, Any

class BaseRiskModel(ABC):
    @property
    @abstractmethod
    def hazard_name(self) -> str:
        """
        Returns the human-readable hazard name (e.g. 'Wildfire').
        """
        pass

    @abstractmethod
    def predict(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs model inference on input data and returns a normalized
        dictionary containing: hazard, risk, probability, confidence,
        explanation (list of strings), and feature_importance (dict).
        """
        pass
